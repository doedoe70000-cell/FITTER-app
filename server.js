const http = require("http");

const PORT = process.env.PORT || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent`;
// 실제 AI 이미지 생성 API 주소와 키는 환경변수로 안전하게 넣습니다.
const EXTERNAL_API_URL = process.env.IMAGE_API_URL || "";
const EXTERNAL_API_KEY = process.env.IMAGE_API_KEY || "";

// 실제 외부 AI 키가 아직 없을 때 서버 연결 확인용으로 돌려주는 1x1 PNG 이미지
const SAMPLE_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    let tooLarge = false;
    req.on("data", (chunk) => {
      if (tooLarge) return;
      raw += chunk;
      if (Buffer.byteLength(raw, "utf8") > 15 * 1024 * 1024) tooLarge = true;
    });
    req.on("end", () => {
      if (tooLarge) {
        reject(new Error("요청 크기가 너무 큽니다."));
        return;
      }
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("잘못된 JSON 형식입니다."));
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const requestPath = new URL(req.url, `http://${req.headers.host || "localhost"}`).pathname;

  if (req.method === "OPTIONS" && requestPath === "/api/analyze") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
    });
    return res.end();
  }

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
    });
    return res.end();
  }

  if (requestPath === "/api/analyze" && req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return sendJson(res, 405, { ok: false, error: "이 엔드포인트는 POST 요청만 지원합니다." });
  }

  if (req.method === "POST" && requestPath === "/api/analyze") {
    try {
      const body = await readJsonBody(req);
      const { photoData = "", profile = {}, options = {} } = body;

      if (!profile || typeof profile !== "object" || Array.isArray(profile) ||
          !options || typeof options !== "object" || Array.isArray(options)) {
        return sendJson(res, 400, { ok: false, error: "신체 정보 또는 스타일 옵션 형식이 올바르지 않습니다." });
      }

      let photoPart = null;
      if (photoData) {
        const match = typeof photoData === "string" &&
          photoData.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/i);
        if (!match || Buffer.from(match[2], "base64").length > 8 * 1024 * 1024) {
          return sendJson(res, 400, { ok: false, error: "사진 데이터가 올바르지 않거나 크기가 너무 큽니다." });
        }
        photoPart = {
          inline_data: {
            mime_type: match[1].toLowerCase(),
            data: match[2],
          },
        };
      }

      if (!GEMINI_API_KEY) {
        return sendJson(res, 503, {
          ok: false,
          error: "서버에 GEMINI_API_KEY가 설정되지 않았습니다.",
        });
      }

      const analysisPrompt = [
        "너는 FITTER의 패션 스타일링 도우미다. 한국어로 답한다.",
        "체형 분석의 각 필드(analysis.summary, bodyShape, proportion, silhouette, stylingConnection)는 반드시 각각 완결된 한국어 3~5문장으로 작성한다. 짧은 한두 문장이나 항목 나열로 끝내지 말고, 입력 근거와 스타일링 이유 및 적용 방법을 구체적으로 설명한다.",
        "analysis.summary에는 입력된 키·몸무게·사진에서 실제로 관찰 가능한 실루엣·선호 핏·무드를 종합한 전체 특징과 스타일링 방향을 3~5문장으로 쓴다.",
        "analysis.bodyShape에는 스트레이트·웨이브·내추럴 등 대중적으로 쓰이는 스타일링 체형 타입 중 사진에서 보이는 특징과 가까운 제안(또는 판단 유보)을 3~5문장으로 쓴다. 사진이 불분명하거나 없으면 단정하지 말고 가능한 범위와 불확실성을 밝힌다.",
        "analysis.proportion에는 사진에서 확인 가능한 상·하체 비율과 어깨·허리·골반 라인 관찰을 3~5문장으로 설명한다. 옷이나 자세로 가려진 부위·치수는 추측하지 말고, 키와 몸무게만으로 라인이나 체형 타입을 확정하지 않는다.",
        "analysis.silhouette에는 선호 핏을 고려해 어울리는 핏, 조절하면 좋은 핏, 원단의 두께와 드레이프성, 상·하의 기장 밸런스를 3~5문장으로 제안한다.",
        "analysis.stylingConnection에는 선택한 보완 포인트와 스타일 무드가 각 추천 코디에 어떻게 반영되는지, 실루엣·소재·기장 선택이 왜 도움이 되는지 3~5문장으로 구체적으로 연결한다.",
        "모든 체형 타입 표현은 패션 스타일링 관점의 참고 제안으로 한정한다. 예: '사진에서 보이는 어깨와 허리선의 인상은 웨이브 체형에 가까운 비율 특징으로 보입니다. 이를 확정적인 진단으로 보기는 어렵지만, 부드럽게 떨어지는 소재와 허리선을 살린 실루엣을 시도해 볼 수 있습니다.' 건강, 성격, 나이, 정체성, 신체의 결함을 추정하거나 평가하지 않는다.",
        "looks는 3~4개 작성한다. 각 look.description도 3~5문장으로, 사용자의 체형 스타일링 제안·선호 핏·무드·보완 포인트와 코디 아이템이 잘 어울리는 이유를 핏·소재·기장 예시와 함께 설명한다. proportion과 stylingTip은 각각 2문장 이상으로 구체적으로 쓴다.",
        "사진이 있으면 옷차림과 노출된 실루엣만 관찰하고, 사진이 없으면 사진을 보았다고 주장하지 말고 입력값만으로 분석한다.",
        "코디 category는 데일리, 오피스, 캐주얼, 포멀 중 하나를 사용하고, genders는 남성복 기준, 여성복 기준, 유니섹스 중에서, fits는 슬림 핏, 스탠다드 핏, 릴랙스 오버핏 중에서 선택한다.",
        "상품은 코디당 2개를 제안하고, 실제 구매 링크나 브랜드를 꾸며내지 않는다. 가격은 원화 기준 예상 가격이다.",
        `사용자 신체 정보: ${JSON.stringify(profile)}`,
        `스타일 옵션: ${JSON.stringify(options)}`,
      ].join("\n");
      const requestParts = [{ text: analysisPrompt }];
      if (photoPart) requestParts.push(photoPart);

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 60000);
      let apiResponse;
      try {
        apiResponse = await fetch(`${GEMINI_API_URL}?key=${encodeURIComponent(GEMINI_API_KEY)}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ parts: requestParts }],
            generationConfig: {
              responseMimeType: "application/json",
              maxOutputTokens: 8192,
              responseSchema: {
                type: "OBJECT",
                properties: {
                  analysis: {
                    type: "OBJECT",
                    properties: {
                      bodyShape: { type: "STRING" },
                      proportion: { type: "STRING" },
                      silhouette: { type: "STRING" },
                      summary: { type: "STRING" },
                      stylingConnection: { type: "STRING" },
                    },
                    required: ["bodyShape", "proportion", "silhouette", "summary", "stylingConnection"],
                  },
                  looks: {
                    type: "ARRAY",
                    items: {
                      type: "OBJECT",
                      properties: {
                        name: { type: "STRING" },
                        category: { type: "STRING" },
                        tags: { type: "ARRAY", items: { type: "STRING" } },
                        description: { type: "STRING" },
                        proportion: { type: "STRING" },
                        stylingTip: { type: "STRING" },
                        genders: { type: "ARRAY", items: { type: "STRING" } },
                        fits: { type: "ARRAY", items: { type: "STRING" } },
                        goals: { type: "ARRAY", items: { type: "STRING" } },
                        bodyTypes: { type: "ARRAY", items: { type: "STRING" } },
                        heightRange: { type: "ARRAY", items: { type: "NUMBER" } },
                        matchRate: { type: "NUMBER" },
                        products: {
                          type: "ARRAY",
                          items: {
                            type: "OBJECT",
                            properties: {
                              name: { type: "STRING" },
                              price: { type: "NUMBER" },
                              description: { type: "STRING" },
                              fitNote: { type: "STRING" },
                            },
                            required: ["name", "price", "description", "fitNote"],
                          },
                        },
                      },
                      required: [
                        "name", "category", "tags", "description", "proportion",
                        "stylingTip", "genders", "fits", "goals", "bodyTypes",
                        "heightRange", "matchRate", "products",
                      ],
                    },
                  },
                },
                required: ["analysis", "looks"],
              },
            },
          }),
        });
      } catch (error) {
        console.error("Gemini analyze request failed:", error.message || error);
        return sendJson(res, error.name === "AbortError" ? 504 : 502, {
          ok: false,
          error: error.name === "AbortError"
            ? "Gemini 분석 시간이 초과되었습니다. 다시 시도해 주세요."
            : "Gemini 분석 서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.",
        });
      } finally {
        clearTimeout(timeout);
      }

      if (!apiResponse.ok) {
        const errorBody = await apiResponse.json().catch(() => ({}));
        console.error("Gemini analyze request failed:", apiResponse.status, errorBody.error?.message || "");
        return sendJson(res, 502, {
          ok: false,
          error: "Gemini 분석 요청에 실패했습니다. 잠시 후 다시 시도해 주세요.",
        });
      }

      const responseBody = await apiResponse.json();
      const responseText = responseBody.candidates?.[0]?.content?.parts
        ?.map((part) => part.text || "")
        .join("")
        .trim();
      if (!responseText) {
        return sendJson(res, 502, { ok: false, error: "Gemini가 분석 결과를 반환하지 않았습니다." });
      }

      let result;
      try {
        result = JSON.parse(responseText);
      } catch {
        console.error("Gemini returned invalid JSON for analyze request.");
        return sendJson(res, 502, { ok: false, error: "Gemini 분석 결과를 JSON으로 읽을 수 없습니다." });
      }
      if (!result.analysis || !Array.isArray(result.looks) || result.looks.length === 0) {
        return sendJson(res, 502, { ok: false, error: "Gemini 분석 결과 형식이 올바르지 않습니다." });
      }

      return sendJson(res, 200, {
        ok: true,
        mode: "gemini",
        analysis: result.analysis,
        looks: result.looks,
      });
    } catch (err) {
      console.error("Analyze request failed:", err.message || err);
      return sendJson(res, 400, {
        ok: false,
        error: err.name === "AbortError"
          ? "Gemini 분석 시간이 초과되었습니다. 다시 시도해 주세요."
          : err.message || "분석 중 오류가 발생했습니다.",
      });
    }
  }

  if (req.method === "POST" && requestPath === "/api/try-on") {
    try {
      const body = await readJsonBody(req);
      const {
        lookTitle = "추천 코디",
        prompt = "",
        imageData = "",
        profile = {},
        outfit = {},
        options = {},
        imageInfo = {},
      } = body;

      if (typeof imageData !== "string" || !imageData.startsWith("data:image/")) {
        return sendJson(res, 400, {
          ok: false,
          error: "업로드한 사진 데이터가 없거나 이미지 형식이 올바르지 않습니다.",
        });
      }

      if (EXTERNAL_API_URL && EXTERNAL_API_KEY) {
        const apiResponse = await fetch(EXTERNAL_API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${EXTERNAL_API_KEY}`,
          },
          body: JSON.stringify({
            prompt: prompt || `${lookTitle} 스타일 착장 이미지 생성`,
            imageData,
            profile,
            outfit,
            options,
            imageInfo,
          }),
        });

        if (!apiResponse.ok) {
          const errText = await apiResponse.text();
          return sendJson(res, 502, {
            ok: false,
            error: "외부 이미지 API 호출 실패",
            detail: errText.slice(0, 300),
          });
        }

        const data = await apiResponse.json();
        return sendJson(res, 200, {
          ok: true,
          mode: "external-ai",
          imageUrl: data.imageUrl || data.url || "",
          imageData: data.imageData || "",
          mimeType: data.mimeType || "image/png",
          lookTitle,
        });
      }

      return sendJson(res, 200, {
        ok: true,
        mode: "local-test-stub",
        message: "서버 연결 확인 완료 (IMAGE_API_URL, IMAGE_API_KEY 설정 시 실제 AI 호출)",
        imageData: `data:image/png;base64,${SAMPLE_PNG_BASE64}`,
        mimeType: "image/png",
        lookTitle,
      });
    } catch (err) {
      return sendJson(res, 400, {
        ok: false,
        error: err.message || "처리 중 오류가 발생했습니다.",
      });
    }
  }

  if (requestPath === "/api/product-image" && req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return sendJson(res, 405, { ok: false, error: "이 엔드포인트는 POST 요청만 지원합니다." });
  }

  if (req.method === "POST" && requestPath === "/api/product-image") {
    try {
      const body = await readJsonBody(req);

      if (EXTERNAL_API_URL && EXTERNAL_API_KEY) {
        const apiResponse = await fetch(EXTERNAL_API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${EXTERNAL_API_KEY}`,
          },
          body: JSON.stringify(body),
        });

        if (!apiResponse.ok) {
          const errText = await apiResponse.text();
          return sendJson(res, 502, {
            ok: false,
            error: "외부 상품 이미지 API 호출 실패",
            detail: errText.slice(0, 300),
          });
        }

        const data = await apiResponse.json();
        return sendJson(res, 200, {
          ok: true,
          mode: "external-ai",
          imageUrl: data.imageUrl || data.url || "",
          imageData: data.imageData || "",
          mimeType: data.mimeType || "image/png",
        });
      }

      return sendJson(res, 200, {
        ok: true,
        mode: "local-test-stub",
        imageData: `data:image/png;base64,${SAMPLE_PNG_BASE64}`,
        mimeType: "image/png",
      });
    } catch (err) {
      return sendJson(res, 400, {
        ok: false,
        error: err.message || "상품 이미지 처리 중 오류가 발생했습니다.",
      });
    }
  }

  return sendJson(res, 404, { ok: false, error: "Not Found" });
});

server.listen(PORT, () => {
  console.log(`Try-on server running at http://localhost:${PORT}`);
});
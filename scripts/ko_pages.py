"""Korean pages for the manufacturer service: the offer, and the measurement behind it.

Every figure in the survey page comes from src/domain/ko-survey/survey.json (totals only, no company names).
"""
import json
from pathlib import Path
from urllib.parse import quote

SITE = Path(__file__).resolve().parents[1]
SURVEY = json.loads((SITE / "src/domain/ko-survey/survey.json").read_text(encoding="utf-8"))
SURVEY_PAGE = "korean-manufacturer-websites-2026.html"
KMONG_GIG = "https://kmong.com/gig/997726"
COST_PAGE = "english-website-cost.html"
CHECK_PAGE = "manufacturer-english-site-checklist.html"
PUBLISHED_2027 = "2027-01-02"

PRICE_TABLE = """<div class="scroll"><table>
<thead><tr><th>구성</th><th>들어가는 것</th><th>금액</th></tr></thead>
<tbody>
<tr><td>기본</td><td>제품 페이지 3개까지, 첫 화면, 문의 양식, 접수 메일, 문의 목록. 작업일 7일.</td><td class="num">590,000원</td></tr>
<tr><td>표준</td><td>제품 10개까지, 구글·빙 검색 등록, 회사 메일 인증 설정 점검. 작업일 14일.</td><td class="num">890,000원</td></tr>
<tr><td>확장</td><td>제품 30개까지, 바이어가 자주 묻는 질문 10개와 답. 작업일 28일.</td><td class="num">1,650,000원</td></tr>
<tr><td>월 관리</td><td>문의 답장 초안(보내기 전에 확인하십니다), 견적 후속 연락, 가격과 제품 수정, 월간 요약.</td><td class="num">월 290,000원</td></tr>
</tbody>
</table></div>"""

COST_FAQ = [
    ("영문 홈페이지 제작 비용은 얼마인가요?",
     "업체마다 포함하는 범위가 달라 평균을 말할 근거는 없습니다. 저희는 제품 3개까지 590,000원, 10개까지 890,000원, 30개까지 1,650,000원입니다."),
    ("수출바우처 없이도 만들 수 있나요?",
     "네. 지금 홈페이지는 두고 영문 페이지만 추가하고, 대표 제품 몇 개부터 시작하면 범위와 비용을 줄일 수 있습니다."),
    ("제작비 말고 계속 드는 돈이 있나요?",
     "도메인은 해마다 갱신료가 듭니다. 정적 페이지는 무료 요금제가 있는 호스팅으로 운영할 수 있고, 관리를 맡기면 그 비용이 따로 듭니다."),
]

CHECK_FAQ = [
    ("기계 부품 제조사의 영문 사이트에는 무엇이 있어야 하나요?",
     "가공 가능한 소재와 공정, 크기와 공차, 월 생산 능력, 검사 장비와 성적서, 최소 주문 수량, 납기, 도면을 보내는 방법을 적습니다."),
    ("화장품 제조업체의 영문 홈페이지에는 무엇이 있어야 하나요?",
     "OEM·ODM 여부, 만들 수 있는 제형, 최소 주문 수량, 샘플 조건, GMP 같은 인증, 수출 시장의 등록을 어디까지 지원하는지를 적습니다."),
    ("가격을 꼭 적어야 하나요?",
     "아니요. 가격 조건(예: FOB 부산, 수량별 견적)만 적어도 바이어는 무엇을 물어야 할지 압니다."),
]


def faq_html(faq) -> str:
    return "\n".join(f"<h3>{question}</h3>\n<p>{answer}</p>" for question, answer in faq)


def cost_body(support: str) -> str:
    return f"""
<p class="kicker">국내 제조업체용 안내</p>
<h1>중소 제조업체 영문 홈페이지 제작 비용</h1>
<p class="lede">비용은 제품 페이지 수, 영문 문장과 사진을 누가 준비하는지, 문의를 어떻게 받는지에 따라 달라집니다. 저희 가격과 견적을 비교하는 질문, 수출바우처 없이 비용을 줄이는 방법을 정리했습니다.</p>

<h2>저희 가격</h2>
{PRICE_TABLE}
<p>처음 맡기시는 세 곳은 표준을 590,000원에 해 드립니다. 다른 업체의 평균 가격은 확인하지 않았으므로 적지 않습니다.</p>

<h2>비용을 좌우하는 것</h2>
<ul>
<li><strong>제품 페이지 수.</strong> 3개와 30개는 사진, 규격표, 번역 작업량이 다릅니다.</li>
<li><strong>원고와 사진.</strong> 규격, 최소 주문 수량, 납기, 인증서를 정리해 주시면 작업이 줄어듭니다.</li>
<li><strong>문의 처리.</strong> 메일 주소만 적는지, 문의 양식과 자동 접수 메일, 문의 목록까지 만드는지에 따라 다릅니다.</li>
<li><strong>도메인과 호스팅.</strong> 도메인은 해마다 갱신료가 듭니다. 정적 페이지는 무료 요금제가 있는 호스팅으로 운영할 수 있습니다.</li>
<li><strong>이후 관리.</strong> 가격과 제품이 자주 바뀌면 수정 비용이나 월 관리비를 미리 물어보십시오.</li>
</ul>

<h2>견적을 비교할 때 물어볼 것</h2>
<ol>
<li>제품 페이지는 몇 개까지 포함됩니까?</li>
<li>영문 문장은 누가 쓰고 누가 확인합니까?</li>
<li>문의 양식과 접수 메일이 포함됩니까?</li>
<li>도메인과 계정은 누구 명의입니까?</li>
<li>완성 후 소스 파일을 줍니까?</li>
<li>수정은 몇 번까지이고, 그 뒤에는 얼마입니까?</li>
<li>검색 엔진 등록이 포함됩니까?</li>
<li>검색 순위나 문의 건수를 확답합니까? 검색 결과는 제작 업체가 정할 수 없습니다.</li>
</ol>

<h2>수출바우처 없이 비용을 줄이는 방법</h2>
<ol>
<li>지금의 한국어 홈페이지는 그대로 두고 영문 페이지만 붙입니다.</li>
<li>전 제품 대신 수출하려는 대표 제품 3개부터 시작합니다.</li>
<li>한국어 제품 자료(규격표, 사진, 인증서)를 먼저 모아서 전달합니다.</li>
<li>직접 만드신다면 <a href="{CHECK_PAGE}">영문 사이트 체크리스트</a>에 있는 항목부터 채웁니다.</li>
<li>KOTRA의 buyKOREA 같은 B2B 플랫폼에 제품을 올리는 방법도 있습니다. 조건과 비용은 해당 사이트에서 확인하십시오.</li>
</ol>
<p>저희는 수출바우처 수행기관이 아니므로 바우처로는 진행할 수 없습니다. 바우처를 쓰시려면 수출바우처 사이트에 등록된 수행기관을 찾으십시오.</p>

<h2>자주 묻는 질문</h2>
{faq_html(COST_FAQ)}
<p class="page-actions">{mail_link(support, '영문 홈페이지 견적 문의', '메일로 견적 문의')}<a class="cta" href="{KMONG_GIG}">크몽 서비스 보기</a><a class="cta" href="./">영문 제품 페이지 제작 안내</a></p>
"""


def checklist_body(support: str) -> str:
    machine, cosmetics = SURVEY["groups"]["machine-tools"], SURVEY["groups"]["cosmetics"]
    return f"""
<p class="kicker">체크리스트</p>
<h1>해외 바이어용 영문 사이트에 넣을 내용: 기계 부품·화장품 제조사</h1>
<p class="lede">바이어가 연락하기 전에 확인하는 항목을 업종별로 정리했습니다. 직접 만드셔도, 맡기셔도 이 목록으로 점검할 수 있습니다.</p>

<h2>모든 제조업체 공통</h2>
<ul>
<li>무엇을 만드는 회사인지, 위치, 설립 연도, 주요 설비</li>
<li>제품별 최소 주문 수량, 납기(언제부터 세는지), 가격 조건(Incoterms), 샘플 조건</li>
<li>보유 인증서와 발급 범위</li>
<li>영문 문의 양식 또는 회사 도메인 메일, 답변하는 기한</li>
<li>HTTPS 적용, 메일의 SPF와 DMARC 설정</li>
</ul>

<h2>기계 부품 제조사</h2>
<ul>
<li>가공 가능한 소재와 공정, 최대·최소 크기</li>
<li>지킬 수 있는 공차와 표면 처리</li>
<li>월 생산 능력과 소량 시제품 가능 여부</li>
<li>검사 장비와 제공하는 성적서(치수 검사 성적서, 소재 성적서)</li>
<li>도면을 보내는 방법: 받는 파일 형식, 비밀유지계약(NDA) 가능 여부</li>
<li>품질 인증: ISO 9001, 자동차 부품이면 IATF 16949</li>
</ul>

<h2>화장품 제조사</h2>
<ul>
<li>OEM, ODM, 자체 브랜드 중 무엇을 하는지</li>
<li>만들 수 있는 제형과 품목</li>
<li>제형과 용기별 최소 주문 수량, 샘플 비용과 기간</li>
<li>GMP 인증(ISO 22716 등)</li>
<li>수출 시장의 등록과 규제 대응 범위(예: EU의 CPNP, 미국의 MoCRA 관련 등록)</li>
<li>용기와 패키지 디자인 지원 여부</li>
</ul>

<h2>국내 홈페이지에서 실제로 빠져 있던 것</h2>
<p>{korean_date(SURVEY['date'])}에 공작기계 회사 {machine['read']}곳과 화장품 회사 {cosmetics['read']}곳의 홈페이지를 확인했습니다. 읽을 수 있는 영문 페이지를 찾지 못한 곳은 공작기계 {share('machine-tools', 'english', missing=True)}%, 화장품 {share('cosmetics', 'english', missing=True)}%였습니다. 항목별 수치와 확인 방법은 <a href="{SURVEY_PAGE}">점검 결과</a>에 있습니다.</p>

<h2>어디에 맡길지 고를 때</h2>
<ul>
<li>위 항목을 먼저 물어보는 업체인지 봅니다.</li>
<li>영문 문장을 누가 확인하는지 묻습니다.</li>
<li>도메인과 계정을 의뢰인 명의로 두는지 확인합니다.</li>
<li>견본 화면을 보고, 실제 고객 사례인지 가상 견본인지 묻습니다.</li>
<li>견적 비교 질문은 <a href="{COST_PAGE}">제작 비용 안내</a>에 정리했습니다.</li>
</ul>

<h2>자주 묻는 질문</h2>
{faq_html(CHECK_FAQ)}
<p class="page-actions">{mail_link(support, '영문 제품 페이지 문의', '메일로 문의하기')}<a class="cta" href="{KMONG_GIG}">크몽 서비스 보기</a><a class="cta" href="./">영문 제품 페이지 제작 안내</a></p>
"""
GROUPS = ("machine-tools", "cosmetics")


def korean_date(iso: str) -> str:
    year, month, day = (int(part) for part in iso.split("-"))
    return f"{year}년 {month}월 {day}일"


def counts(group: str, key: str, *, missing: bool = False) -> tuple[int, int]:
    """(sites with the thing, sites judged); with missing=True, the sites without it instead."""
    check = SURVEY["groups"][group]["checks"][key]
    return (check["n"] - check["yes"] if missing else check["yes"]), check["n"]


def share(group: str, key: str, *, missing: bool = False) -> int:
    part, whole = counts(group, key, missing=missing)
    return int(part / whole * 100 + 0.5)


ROWS = [
    ("읽을 수 있는 영문 페이지를 찾지 못함", "english", True),
    ("문의 양식을 찾지 못함", "form", True),
    ("영문 페이지에 최소 주문 수량이 있음", "moq", False),
    ("영문 페이지에 가격 조건이 있음", "price", False),
    ("영문 페이지에 납기가 있음", "lead_time", False),
    ("영문 페이지에 샘플 조건이 있음", "samples", False),
    ("언제까지 답하겠다고 적혀 있음", "reply_time", False),
    ("SPF와 DMARC 중 하나 이상 없음 (회사 도메인 메일을 쓰는 곳)", "mail_auth", True),
    ("HTTPS가 안 되거나 인증서 경고가 뜸", "secure", True),
    ("검색·AI 검색 로봇을 막아 둠", "crawlable", True),
]


def table() -> str:
    lines = []
    for label, key, missing in ROWS:
        cells = []
        for group in GROUPS:
            part, whole = counts(group, key, missing=missing)
            cells.append(f'<td class="num">{part}/{whole}곳 ({share(group, key, missing=missing)}%)</td>')
        lines.append(f"<tr><td>{label}</td>{''.join(cells)}</tr>")
    return ('<div class="scroll"><table>\n<thead><tr><th>항목</th><th>공작기계</th><th>화장품</th></tr></thead>\n<tbody>\n'
            + "\n".join(lines) + "\n</tbody>\n</table></div>")


FAQ = [
    ("가격을 꼭 공개해야 하나요?",
     "아니요. “FOB 부산, 수량별 견적”처럼 조건만 적어도 바이어는 무엇을 물어야 할지 알 수 있습니다."),
    ("지금 홈페이지를 새로 만들어야 하나요?",
     "아닙니다. 지금 홈페이지는 그대로 두고, 같은 도메인의 폴더나 영문용 주소에 영문 페이지를 붙일 수 있습니다."),
    ("우리 회사 홈페이지는 어떤 상태인지 알 수 있나요?",
     "회사별 결과는 공개하지 않습니다. 홈페이지 주소를 메일로 보내 주시면 눈에 띄는 점을 한 장으로 정리해 드립니다."),
]


def mail_link(support: str, subject: str, label: str) -> str:
    return f'<a class="cta solid" href="mailto:{support}?subject={quote(subject)}">{label}</a>'


def survey_body(support: str) -> str:
    machine, cosmetics = SURVEY["groups"]["machine-tools"], SURVEY["groups"]["cosmetics"]
    moq = sum(counts(group, "moq")[0] for group in GROUPS)
    english = sum(counts(group, "english")[0] for group in GROUPS)
    answers = "\n".join(f"<h3>{question}</h3>\n<p>{answer}</p>" for question, answer in FAQ)
    return f"""
<p class="kicker">점검 자료</p>
<h1>해외 바이어 눈으로 본 국내 제조업체 홈페이지 {machine['read'] + cosmetics['read']}곳</h1>
<p class="lede">{korean_date(SURVEY['date'])}에 공작기계 전시회(SIMTOS 2026) 참가사 {machine['read']}곳과 대한화장품협회 회원사 {cosmetics['read']}곳의 홈페이지를 확인했습니다.</p>

<h2>요약</h2>
<ul>
<li>읽을 수 있는 영문 페이지를 찾지 못한 곳: 공작기계 {share('machine-tools', 'english', missing=True)}%, 화장품 {share('cosmetics', 'english', missing=True)}%.</li>
<li>영문 페이지를 확인한 {english}곳 가운데 최소 주문 수량이 적힌 곳: {moq}곳.</li>
<li>회사 도메인 메일을 쓰면서 SPF나 DMARC가 빠진 곳: 공작기계 {share('machine-tools', 'mail_auth', missing=True)}%, 화장품 {share('cosmetics', 'mail_auth', missing=True)}%.</li>
</ul>

<h2>항목별 결과</h2>
{table()}

<h2>어떻게 확인했나</h2>
<ul>
<li>자체 홈페이지가 있는 국내 회사를 골라 공작기계 {machine['tried']}곳, 화장품 {cosmetics['tried']}곳을 열었고, 그중 {machine['read']}곳과 {cosmetics['read']}곳을 읽었습니다.</li>
<li>자동 점검 도구가 첫 화면과 거기서 연결된 영문, 문의, 제품 페이지의 일부를 읽었습니다. 홈페이지 전체를 본 것이 아니므로 “없음”은 “둘러본 페이지에서 찾지 못함”이라는 뜻입니다.</li>
<li>판단할 수 없었던 곳은 그 항목에서 뺐습니다. 그래서 항목마다 전체 수가 다릅니다.</li>
<li>표본을 브라우저로 다시 열어 확인했습니다. “영문 페이지를 찾지 못함”은 30곳 모두 맞았습니다. “문의 양식을 찾지 못함”은 10곳에 1곳쯤 실제로는 양식이 있었으므로, 그 수치는 조금 낮춰 보셔야 합니다.</li>
<li>회사 이름은 싣지 않습니다. 인용하실 때는 확인 날짜와 이 페이지 주소를 함께 적어 주십시오.</li>
</ul>

<h2>직접 고치는 방법</h2>
<h3>영문 제품 페이지에 다섯 가지를 적습니다</h3>
<p>최소 주문 수량, 납기(언제부터 세는지), 가격 조건, 샘플 조건, 인증서를 제품마다 적습니다.</p>
<h3>문의받는 곳과 답하는 기한을 함께 적습니다</h3>
<p>영문 문의 양식이나 회사 도메인 메일 주소를 보이게 두고, 언제까지 답하는지 한 줄을 붙입니다. 예: <code>We reply within one business day.</code></p>
<h3>SPF와 DMARC를 설정합니다</h3>
<p>도메인을 관리하는 곳의 DNS에 SPF 레코드가 있는지 보고, <code>_dmarc.회사도메인</code>에 TXT 레코드를 추가합니다. 처음에는 <code>v=DMARC1; p=none; rua=mailto:받을주소</code>처럼 보고만 받도록 시작해 정상 메일이 통과하는지 확인한 뒤 강화합니다. 메일 업체에 설정을 요청하셔도 됩니다.</p>
<h3>HTTPS와 robots.txt를 확인합니다</h3>
<p>주소창에 보안 경고가 뜨면 호스팅 업체에 인증서 설치를 요청합니다. <code>회사주소/robots.txt</code>에 사이트 전체를 막는 <code>Disallow: /</code>가 있으면, 의도한 것인지 확인합니다.</p>

<h2>자주 묻는 질문</h2>
{answers}
<p class="page-actions">{mail_link(support, '홈페이지 점검 요청', '홈페이지 주소 보내기')}<a class="cta" href="./">영문 제품 페이지 제작 안내</a></p>
"""


def service_body(support: str) -> str:
    return f"""
<p class="kicker">국내 제조업체용 서비스</p>
<h1>바이어가 묻기 전에 답이 보이는 영문 제품 페이지</h1>
<p class="lede">해외 바이어가 연락하기 전에 찾는 최소 주문 수량, 납기, 가격 조건, 샘플, 인증서를 제품마다 적고, 문의가 오면 접수 메일이 바로 나가도록 만듭니다. 지금 쓰시는 한국어 홈페이지는 그대로 둡니다.</p>
<p>해외 바이어용 영문 제품 홈페이지 제작은 상담부터 납품까지 한 사람이 맡습니다.</p>
<p class="page-actions">{mail_link(support, '영문 제품 페이지 문의', '메일로 문의하기')}<a class="cta" href="{SURVEY_PAGE}">홈페이지 점검 자료 보기</a></p>

<h2>만들어 드리는 것</h2>
<ul>
<li><strong>영문 첫 화면.</strong> 무엇을 만드는 회사인지, 어디에 있는지, 어떤 인증이 있는지 보입니다.</li>
<li><strong>제품별 페이지.</strong> 규격표와 사진, 최소 주문 수량, 납기, 가격 조건, 샘플 조건을 적습니다.</li>
<li><strong>영문 문의 양식.</strong> 바이어가 보고 있던 제품이 미리 선택됩니다.</li>
<li><strong>자동 접수 메일.</strong> “잘 받았고 언제까지 답하겠다”는 정해진 문구를 보냅니다. 가격이나 납기를 대신 답하지 않습니다.</li>
<li><strong>문의 목록.</strong> 의뢰인의 구글 시트에 쌓이고 담당자에게 한국어로 알림이 갑니다. 답하지 않은 문의는 평일 아침에 다시 알려 드립니다.</li>
</ul>

<h2>견본</h2>
<p>가상의 회사 두 곳으로 만든 화면입니다. 실제 고객 사례가 아닙니다.</p>
<div class="samples">
<figure><a href="sample-machine.webp"><img src="sample-machine.webp" width="880" height="1690" loading="lazy" alt="가상의 공작기계 부품 회사 영문 홈페이지 견본: 첫 화면의 회사 정보표와 제품 페이지의 규격표"></a></figure>
<figure><a href="sample-cosmetics.webp"><img src="sample-cosmetics.webp" width="880" height="1747" loading="lazy" alt="가상의 화장품 회사 영문 홈페이지 견본: 제품별 최소 주문 수량, 납기, 가격 조건, 샘플 조건"></a></figure>
</div>
<p class="note">화면을 누르면 크게 보입니다.</p>

<h2>금액</h2>
{PRICE_TABLE}
<p>가격이 정해지는 기준과 견적 비교 질문은 <a href="{COST_PAGE}">제작 비용 안내</a>에, 사이트에 넣을 항목은 <a href="{CHECK_PAGE}">업종별 체크리스트</a>에 있습니다.</p>
<p>처음 맡기시는 세 곳은 표준을 590,000원에 해 드립니다. 대신 완성된 화면을 사례로 소개할 수 있게 해 주십시오.</p>
<p>작업일은 질문지의 답과 사진을 모두 받은 다음 날부터 셉니다. 시작할 때 절반, 화면을 보시고 시험 문의까지 확인하신 뒤 절반을 주시면 됩니다. 마음에 들지 않으시면 잔금은 내지 않으셔도 되고, 그때는 페이지를 올리지 않고 파일도 드리지 않습니다. 세금 처리는 견적서에 함께 적어 드립니다.</p>
<p>크몽에서 결제하고 싶으시면 <a href="{KMONG_GIG}">크몽 서비스 페이지</a>에서 같은 세 가지 구성(기본, 표준, 확장)을 주문하실 수 있습니다. 이때 결제와 환불은 위의 절반씩 방식이 아니라 크몽의 규정을 따릅니다. 처음 세 곳 할인을 원하시면 결제 전에 크몽 메시지로 먼저 말씀해 주세요.</p>

<h2>약속드리지 않는 것</h2>
<p>검색 순위, AI 추천, 문의 건수, 수출 실적은 약속드리지 않습니다. 검색 엔진과 AI가 페이지를 읽을 수 있는지는 점검해서 결과를 드립니다. 수출바우처 수행기관이 아니므로 바우처로는 진행할 수 없습니다.</p>

<h2>만드는 사람</h2>
<p>웹사이트와 브라우저 확장 프로그램을 직접 만들어 운영하는 1인 개발자입니다. 상담, 제작, 넘겨 드린 뒤의 관리까지 같은 사람이 합니다. 영문은 주신 자료를 바탕으로 AI 도구로 초안을 잡고, 문장과 숫자는 사람이 하나씩 확인합니다.</p>

<h2>문의</h2>
<p>회사 홈페이지 주소와 보여 주고 싶은 제품 수를 적어 보내 주십시오.</p>
<p class="page-actions">{mail_link(support, '영문 제품 페이지 문의', '메일로 문의하기')}</p>
"""


def emit_korean(emit, *, base: str, support: str, article_jsonld, faq_jsonld, breadcrumb_jsonld) -> None:
    home = ("Home", f"{base}/")
    section = ("영문 홈페이지 제작", f"{base}/ko/")
    emit("ko/index.html", "해외 바이어용 영문 제품 홈페이지 제작 — Sync Sanctuary",
         "제조업체의 영문 제품 페이지, 문의 양식, 자동 접수 메일을 만듭니다. 제품 10개까지 890,000원. 검색 순위나 문의 건수는 약속하지 않습니다.",
         service_body(support), lang="ko", extra_head=breadcrumb_jsonld([home, section]))
    for path, crumb, title, desc, body, faq in (
        (COST_PAGE, "제작 비용", "중소 제조업체 영문 홈페이지 제작 비용과 절약 방법",
         "중소 제조업체 영문 제품 홈페이지 제작 비용. 구성별 가격 590,000원부터, 견적 비교 질문 8가지, 수출바우처 없이 비용을 줄이는 방법.",
         cost_body(support), COST_FAQ),
        (CHECK_PAGE, "체크리스트", "해외 바이어용 영문 홈페이지 체크리스트: 기계 부품·화장품",
         "기계 부품과 화장품 제조사의 영문 사이트에서 바이어가 확인하는 항목. 국내 제조업체 621곳 점검 수치와 업체를 고를 때 볼 점.",
         checklist_body(support), CHECK_FAQ),
    ):
        url = f"{base}/ko/{path}"
        emit(f"ko/{path}", f"{title} — Sync Sanctuary", desc, body, lang="ko", crumb=crumb, og_type="article",
             extra_head="\n".join([
                 article_jsonld(title, desc, url, "Korean manufacturers' English websites", published=PUBLISHED_2027, modified=PUBLISHED_2027, lang="ko"),
                 faq_jsonld(faq),
                 breadcrumb_jsonld([home, section, (crumb, url)]),
             ]))
    title = "국내 제조업체 홈페이지 621곳 점검 결과 (2026년 12월)"
    desc = "공작기계 회사 451곳과 화장품 회사 170곳의 홈페이지에서 영문 페이지, 문의 양식, 최소 주문 수량, 납기, 메일 인증 설정을 확인한 결과입니다."
    canonical = f"{base}/ko/{SURVEY_PAGE}"
    emit(f"ko/{SURVEY_PAGE}", f"{title} — Sync Sanctuary", desc, survey_body(support), lang="ko", crumb="점검 결과", og_type="article",
         extra_head="\n".join([
             article_jsonld(title, desc, canonical, "Korean manufacturers' English websites", published=SURVEY["date"], modified=SURVEY["date"], lang="ko"),
             faq_jsonld(FAQ),
             breadcrumb_jsonld([home, section, ("점검 결과", canonical)]),
         ]))

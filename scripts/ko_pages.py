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
<div class="scroll"><table>
<thead><tr><th>구성</th><th>들어가는 것</th><th>금액</th></tr></thead>
<tbody>
<tr><td>기본</td><td>제품 페이지 3개까지, 첫 화면, 문의 양식, 접수 메일, 문의 목록. 작업일 7일.</td><td class="num">590,000원</td></tr>
<tr><td>표준</td><td>제품 10개까지, 구글·빙 검색 등록, 회사 메일 인증 설정 점검. 작업일 14일.</td><td class="num">890,000원</td></tr>
<tr><td>확장</td><td>제품 30개까지, 바이어가 자주 묻는 질문 10개와 답. 작업일 28일.</td><td class="num">1,650,000원</td></tr>
<tr><td>월 관리</td><td>문의 답장 초안(보내기 전에 확인하십니다), 견적 후속 연락, 가격과 제품 수정, 월간 요약.</td><td class="num">월 290,000원</td></tr>
</tbody>
</table></div>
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
    title = "국내 제조업체 홈페이지 621곳 점검 결과 (2026년 12월)"
    desc = "공작기계 회사 451곳과 화장품 회사 170곳의 홈페이지에서 영문 페이지, 문의 양식, 최소 주문 수량, 납기, 메일 인증 설정을 확인한 결과입니다."
    canonical = f"{base}/ko/{SURVEY_PAGE}"
    emit(f"ko/{SURVEY_PAGE}", f"{title} — Sync Sanctuary", desc, survey_body(support), lang="ko", crumb="점검 결과", og_type="article",
         extra_head="\n".join([
             article_jsonld(title, desc, canonical, "Korean manufacturers' English websites", published=SURVEY["date"], modified=SURVEY["date"], lang="ko"),
             faq_jsonld(FAQ),
             breadcrumb_jsonld([home, section, ("점검 결과", canonical)]),
         ]))

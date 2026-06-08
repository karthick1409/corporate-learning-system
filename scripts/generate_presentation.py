"""Generate Propeller presentation aligned with Expectations_overall.txt (§1–§6)."""
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

OUTPUT = "Corporate_Learning_System_Presentation.pptx"

NAVY = RGBColor(0x1A, 0x36, 0x5D)
TEAL = RGBColor(0x00, 0x96, 0x88)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
DARK = RGBColor(0x33, 0x33, 0x33)
GRAY = RGBColor(0x66, 0x66, 0x66)
LIGHT_BG = RGBColor(0xF0, 0xF4, 0xF8)


def set_slide_bg(slide, color):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_header_bar(slide, title_text, subtitle=None):
    bar = slide.shapes.add_shape(
        MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(10), Inches(1.1)
    )
    bar.fill.solid()
    bar.fill.fore_color.rgb = NAVY
    bar.line.fill.background()
    tf = bar.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = title_text
    p.font.size = Pt(28)
    p.font.bold = True
    p.font.color.rgb = WHITE
    p.alignment = PP_ALIGN.LEFT
    tf.margin_left = Inches(0.5)
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    if subtitle:
        sub = slide.shapes.add_textbox(Inches(0.6), Inches(1.15), Inches(8.8), Inches(0.35))
        sp = sub.text_frame.paragraphs[0]
        sp.text = subtitle
        sp.font.size = Pt(13)
        sp.font.italic = True
        sp.font.color.rgb = TEAL


def add_bullets(slide, items, left=0.6, top=1.4, width=8.8, height=5.5, font_size=18):
    box = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = box.text_frame
    tf.word_wrap = True
    for i, item in enumerate(items):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        if isinstance(item, tuple):
            text, level = item
            p.text = text
            p.level = level
        else:
            p.text = item
            p.level = 0
        p.font.size = Pt(font_size)
        p.font.color.rgb = DARK
        p.space_after = Pt(6)


def add_two_column(slide, left_title, left_items, right_title, right_items, top=1.35):
    lt = slide.shapes.add_textbox(Inches(0.6), Inches(top), Inches(4.2), Inches(0.45))
    lp = lt.text_frame.paragraphs[0]
    lp.text = left_title
    lp.font.size = Pt(19)
    lp.font.bold = True
    lp.font.color.rgb = TEAL
    add_bullets(slide, left_items, left=0.6, top=top + 0.5, width=4.2, height=5.0, font_size=14)

    rt = slide.shapes.add_textbox(Inches(5.2), Inches(top), Inches(4.2), Inches(0.45))
    rp = rt.text_frame.paragraphs[0]
    rp.text = right_title
    rp.font.size = Pt(19)
    rp.font.bold = True
    rp.font.color.rgb = TEAL
    add_bullets(slide, right_items, left=5.2, top=top + 0.5, width=4.2, height=5.0, font_size=14)


def add_table_slide(slide, headers, rows, top=1.4, col_widths=None, font_size=11):
    cols = len(headers)
    table_shape = slide.shapes.add_table(
        len(rows) + 1, cols, Inches(0.5), Inches(top), Inches(9.0), Inches(0.36 * (len(rows) + 2))
    )
    table = table_shape.table
    if col_widths:
        for j, w in enumerate(col_widths):
            table.columns[j].width = Inches(w)
    for j, h in enumerate(headers):
        cell = table.cell(0, j)
        cell.text = h
        for p in cell.text_frame.paragraphs:
            p.font.bold = True
            p.font.size = Pt(12)
            p.font.color.rgb = WHITE
        cell.fill.solid()
        cell.fill.fore_color.rgb = NAVY
    for i, row in enumerate(rows):
        for j, val in enumerate(row):
            cell = table.cell(i + 1, j)
            cell.text = val
            for p in cell.text_frame.paragraphs:
                p.font.size = Pt(font_size)
                p.font.color.rgb = DARK


def slide_title(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_slide_bg(slide, NAVY)
    accent = slide.shapes.add_shape(
        MSO_SHAPE.RECTANGLE, Inches(0), Inches(3.2), Inches(10), Inches(0.08)
    )
    accent.fill.solid()
    accent.fill.fore_color.rgb = TEAL
    accent.line.fill.background()

    title = slide.shapes.add_textbox(Inches(0.8), Inches(1.5), Inches(8.4), Inches(1.5))
    tp = title.text_frame.paragraphs[0]
    tp.text = "Corporate Learning Progress,\nIntervention & Compliance Tracking System"
    tp.font.size = Pt(32)
    tp.font.bold = True
    tp.font.color.rgb = WHITE

    sub = slide.shapes.add_textbox(Inches(0.8), Inches(3.5), Inches(8.4), Inches(1.4))
    sp = sub.text_frame.paragraphs[0]
    sp.text = (
        "Tehnothon Propeller — Architect Track\n"
        "Final Presentation — Expectations_overall.txt §1–§6"
    )
    sp.font.size = Pt(17)
    sp.font.color.rgb = RGBColor(0xCC, 0xDD, 0xEE)

    footer = slide.shapes.add_textbox(Inches(0.8), Inches(6.3), Inches(8.4), Inches(0.8))
    fp = footer.text_frame.paragraphs[0]
    fp.text = "June 2026  |  http://localhost:8080/#/login  |  Swagger: /swagger-ui.html"
    fp.font.size = Pt(13)
    fp.font.color.rgb = GRAY


def slide_agenda(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_slide_bg(slide, LIGHT_BG)
    add_header_bar(slide, "Presentation Agenda", "Expectations_overall.txt — Deliverables & Presentation Flow")

    add_table_slide(slide,
        ["#", "Topic", "Expectations Ref", "Artifact / Slide"],
        [
            ["1", "Problem Statement & Work Distribution", "§6a · §1", "Problem analysis doc + Team table"],
            ["2", "Scope: In · Out · Future", "§1c–e", "Problem Statement Analysis"],
            ["3", "Solution Overview", "§6b", "End-to-end workflow + must-haves"],
            ["4", "Architecture Overview", "§6c · §4", "Three-plane model + HLD doc"],
            ["5", "Tech Stack · Dev · Test · CI/CD", "§4a–f", "HLD + build.ps1 + smoke-test.ps1"],
            ["6", "Use Cases · Tests · Traceability", "§2 · §3", "Use Case + Test Case docs"],
            ["7", "POC — Working Prototype", "§5 · §6d", "Live demo + repository"],
            ["8", "Future Scope", "§6e · §1e · §5f", "Roadmap + known gaps"],
            ["9", "Questions & Answers", "§6f", "Anticipated Q&A"],
        ],
        top=1.35,
        col_widths=[0.5, 2.8, 1.5, 4.2],
    )

    note = slide.shapes.add_textbox(Inches(0.5), Inches(6.3), Inches(9), Inches(0.5))
    np = note.text_frame.paragraphs[0]
    np.text = "Suggested duration: 15–18 minutes presentation + 5+ minutes Q&A"
    np.font.size = Pt(12)
    np.font.italic = True
    np.font.color.rgb = GRAY


def slide_problem_and_work_distribution(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_slide_bg(slide, LIGHT_BG)
    add_header_bar(slide, "Problem Statement & Work Distribution", "Expectations §6a · §1a–b")

    add_bullets(slide, [
        ("Problem (§1a): Organizations accountable for learning outcomes & compliance", 0),
        ("Learning data fragmented across LMS, assessments, trainer notes", 1),
        ("At-risk employees detected too late — interventions are reactive", 1),
        ("Expected (§1b): Consolidation layer — NOT a full corporate LMS", 0),
        ("Must deliver: profiles · rules · at-risk classification · interventions · reports", 1),
    ], top=1.35, font_size=14, height=2.0)

    add_table_slide(slide,
        ["Team Member", "Role", "Contribution — Let Them Present (§5h)"],
        [
            ["[Name 1]", "Software Architect", "Problem analysis, use cases, test strategy, HLD, rules schema"],
            ["[Name 2]", "Backend Developer", "Spring Boot APIs, profile engine, rules evaluator, Flyway"],
            ["[Name 3]", "Full-stack / UI", "MUI React 18 portal — sidebar nav, 12 screens, API integration"],
            ["[Name 4]", "QA Engineer", "46+ test cases, traceability matrix, automated rule tests"],
            ["[Name 5]", "DevOps", "Docker Compose, build.ps1, POC deployment docs, smoke tests"],
        ],
        top=3.35,
        col_widths=[1.3, 1.5, 6.2],
        font_size=10,
    )

    note = slide.shapes.add_textbox(Inches(0.5), Inches(6.5), Inches(9), Inches(0.4))
    np = note.text_frame.paragraphs[0]
    np.text = "Update [Name 1–5] before presenting — each member speaks ~15 sec on their row"
    np.font.size = Pt(11)
    np.font.italic = True
    np.font.color.rgb = GRAY


def slide_scope(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_slide_bg(slide, LIGHT_BG)
    add_header_bar(slide, "Scope: In · Out · Future", "Expectations §1c–e")

    add_two_column(
        slide,
        "In Scope (§1c)",
        [
            "API ingestion: attendance, assessments, competency milestones",
            "Rule-based risk identification (configurable JSON)",
            "Intervention tracking: remedial, coaching, mentoring",
            "Compliance-ready reporting (CSV, HTML, PDF)",
            "Dashboards for L&D, Trainer, Compliance, Employee",
        ],
        "Out of Scope (§1d)",
        [
            "Full corporate LMS",
            "SCORM / course authoring",
            "Content delivery & video hosting",
            "Payroll / HRIS replacement",
            "ML-based risk scoring (MVP = rules only)",
        ],
        top=1.35,
    )

    future = slide.shapes.add_textbox(Inches(0.6), Inches(5.5), Inches(8.8), Inches(1.2))
    tf = future.text_frame
    p = tf.paragraphs[0]
    p.text = "Future Scope (§1e): RBAC by default · email/Teams alerts · ML explainability · multi-tenant SaaS · SSO · Kafka streaming"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = TEAL


def slide_solution_overview(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_slide_bg(slide, LIGHT_BG)
    add_header_bar(slide, "Solution Overview", "Expectations §6b")

    add_two_column(
        slide,
        "What We Built",
        [
            "Early-intervention & compliance tracking system",
            "Consolidates learning data from external systems",
            "Configurable JSON risk rules with dry-run",
            "Full intervention lifecycle with effectiveness tracking",
            "MUI employer portal — sidebar nav, 12 routes",
            "100% of problem-statement must-haves delivered",
        ],
        "End-to-End Workflow",
        [
            "1. Ingest via REST API (X-API-Key) or CSV upload",
            "2. Profile engine aggregates learning profiles",
            "3. Rules engine batch + on-demand risk evaluation",
            "4. At-risk queue with severity & recommended actions",
            "5. L&D / Trainer assigns & tracks interventions",
            "6. Compliance officer exports audit-ready reports",
        ],
        top=1.35,
    )


def slide_architecture_overview(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_slide_bg(slide, LIGHT_BG)
    add_header_bar(slide, "Architecture Overview", "Expectations §6c · §4d Orchestration")

    add_bullets(slide, [
        ("Modular Monolith — single JAR, Docker-ready, clean package boundaries", 0),
        ("Three-Plane Model (§4d):", 0),
        ("Data Plane — Ingestion · Profile · Interventions · Error queue", 1),
        ("Rules Plane — JSON rules · Risk evaluator · Dry-run · Versioning", 1),
        ("Reporting Plane — Dashboards · Compliance reports · CSV/HTML/PDF", 1),
        ("External: LMS · Assessment Platform · HRIS → REST APIs", 0),
    ], top=1.35, font_size=14, height=3.2)

    planes = [
        ("Data Plane", 0.6, 4.5, TEAL),
        ("Rules Plane", 3.5, 4.5, NAVY),
        ("Reporting Plane", 6.4, 4.5, RGBColor(0x45, 0x7B, 0x9D)),
    ]
    for label, x, y, color in planes:
        box = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(2.5), Inches(0.6))
        box.fill.solid()
        box.fill.fore_color.rgb = color
        box.line.fill.background()
        tf = box.text_frame
        p = tf.paragraphs[0]
        p.text = label
        p.font.size = Pt(12)
        p.font.bold = True
        p.font.color.rgb = WHITE
        p.alignment = PP_ALIGN.CENTER
        tf.vertical_anchor = MSO_ANCHOR.MIDDLE

    add_table_slide(slide,
        ["Alternative (§4c)", "Chosen", "Rationale"],
        [
            ["Microservices", "Modular monolith", "Faster POC; simpler audit; sufficient for 1,000s of employees"],
            ["MongoDB", "PostgreSQL + JSONB", "ACID for compliance; relational profiles + flexible rules"],
            ["ASP.NET Core", "Spring Boot + Java", "OpenAPI + Batch ecosystem; enterprise L&D fit"],
        ],
        top=5.4,
        font_size=10,
    )


def slide_tech_stack(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_slide_bg(slide, LIGHT_BG)
    add_header_bar(slide, "Tech Stack · Dev · Test · Deploy · CI/CD", "Expectations §4a–f")

    add_table_slide(slide,
        ["Area", "Technology", "Why (§4b)"],
        [
            ["Frontend", "React 18 + MUI 9 + Vite", "Enterprise UI; sidebar portal; toast notifications"],
            ["Backend", "Spring Boot 2.7 + Java 11", "REST API, batch scheduler, OpenAPI, RBAC"],
            ["Database", "H2 (local) / PostgreSQL 16", "ACID; JSONB rules; Flyway migrations"],
            ["Dev (§4e)", "build.ps1 · Docker Compose · local/staging/prod profiles", "Reproducible builds"],
            ["Test (§4e)", "Maven tests · smoke-test.ps1 · 46+ documented test cases", "RuleEvaluator + RiskIntegration"],
            ["Deploy (§4e)", "java -jar · docker compose up --build", "POC_DEPLOYMENT_REFERENCE.md"],
            ["CI/CD/CT (§4f)", "GitHub Actions → build + test → Docker image", "Golden rule tests on every PR"],
        ],
        top=1.35,
        font_size=10,
    )


def slide_use_cases_tests(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_slide_bg(slide, LIGHT_BG)
    add_header_bar(slide, "Use Cases · Tests · Traceability", "Expectations §2 · §3")

    add_two_column(
        slide,
        "Use Case Documentation (§2)",
        [
            "30 use cases across 6 actor roles",
            "User flows: ingest → profile → risk → intervene → report",
            "Actors: L&D Admin, Trainer, Compliance, Employee, Integrator, Line Manager",
            "Sequence diagrams for ingestion & risk evaluation",
            "RBAC matrix — restrictions & rights per role",
            "Doc: Corporate_Learning_System_Use_Case_Documentation.md",
        ],
        "Test Case Documentation (§3)",
        [
            "Test plan with functional & integration coverage",
            "46+ test cases mapped to use cases",
            "Requirement traceability matrix (UC → TC → API)",
            "Automated: RuleEvaluatorTest, RiskIntegrationTest",
            "Smoke: scripts/smoke-test.ps1 (-Full includes UI build)",
            "Doc: Corporate_Learning_System_Test_Case_Documentation.md",
        ],
        top=1.35,
    )


def slide_poc_summary(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_slide_bg(slide, LIGHT_BG)
    add_header_bar(slide, "POC Summary", "Expectations §5 · §6d")

    add_table_slide(slide,
        ["POC Requirement (§5)", "Evidence"],
        [
            ["a. Working Prototype", "Spring Boot + MUI React portal — 12 screens, 15 rules, 10 employees seeded"],
            ["b. Code Repository", "propeller-architect/ — backend/, frontend/, docs/"],
            ["c. README Documentation", "README.md + POC_DEPLOYMENT_REFERENCE.md"],
            ["d. Deployment Instructions", ".\\build.ps1 → java -jar ... OR docker compose up --build"],
            ["e. Known Issues / Limitations", "RBAC off by default · email not implemented · Java 11/Boot 2.7"],
            ["f. Future Improvements", "Boot 3/Java 17 · Redis cache · separate role UIs · ML scoring"],
            ["h. Team Contributions", "Each member presents their row (see slide 2)"],
        ],
        top=1.35,
        col_widths=[2.5, 6.5],
        font_size=10,
    )

    metrics = slide.shapes.add_textbox(Inches(0.5), Inches(5.8), Inches(9), Inches(1.0))
    tf = metrics.text_frame
    p = tf.paragraphs[0]
    p.text = "Seed data: 10 employees · 3 departments · 15 active rules · 6 interventions · 2 ingestion errors"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = TEAL


def slide_poc_demo(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_slide_bg(slide, LIGHT_BG)
    add_header_bar(slide, "Live Demo Script", "Expectations §6d — ~3 minutes")

    add_table_slide(slide,
        ["Step", "Action", "Highlight"],
        [
            ["1", "http://localhost:8080/#/login → Sign in as Employer", "MUI gradient login · one-click access"],
            ["2", "L&D Dashboard — sidebar navigation", "KPI cards · severity chart · at-risk queue"],
            ["3", "Click at-risk employee → Learning Records", "Attendance / assessments / milestones tabs"],
            ["4", "Risk Rules → dry-run or edit", "JSON rules · versioning · deterministic evaluation"],
            ["5", "Interventions → assign to at-risk employee", "Search picker · approval workflow"],
            ["6", "Run Risk Evaluation", "Toast notification · queue refreshes"],
            ["7", "Compliance → Generate report → Export PDF", "Audit-ready CSV / HTML / PDF"],
            ["8", "Error Queue → Replay · Audit Trail", "Ingestion reconciliation · compliance log"],
        ],
        top=1.35,
        col_widths=[0.5, 3.8, 4.7],
        font_size=10,
    )


def slide_future_scope(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_slide_bg(slide, LIGHT_BG)
    add_header_bar(slide, "Future Scope", "Expectations §6e · §1e · §5f")

    add_two_column(
        slide,
        "Near-Term (§5f)",
        [
            "Enable RBAC by default — full role login flows",
            "Email / Teams notifications on at-risk flags",
            "Spring Boot 3.2 + Java 17 upgrade",
            "Redis caching for dashboard performance",
            "Separate polished portals per role",
        ],
        "Long-Term (§1e)",
        [
            "ML-based risk scoring with explainability",
            "Multi-tenant isolation for enterprise SaaS",
            "SSO (SAML / OIDC) integration",
            "Real-time ingestion via Kafka",
            "Kubernetes + HA PostgreSQL (10k+ employees)",
        ],
        top=1.35,
    )


def slide_qa(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_slide_bg(slide, LIGHT_BG)
    add_header_bar(slide, "Questions & Answers", "Expectations §6f")

    add_table_slide(slide,
        ["Question", "Answer"],
        [
            ["Why not a full LMS?", "Scope = consolidation & early intervention — LMS stays system of record"],
            ["How avoid false positives?", "Configurable rules + dry-run + severity tiers + human-in-the-loop"],
            ["Competency progression?", "Milestone-first model — levels, not just course completion %"],
            ["Rules without code deploy?", "JSON in DB, versioned — activation creates audit trail"],
            ["Ingestion failures?", "Error queue + replay — HTTP 422, no silent corruption"],
            ["Intervention effectiveness?", "Re-evaluation after outcome — before vs after risk level"],
            ["UI redesign value?", "MUI sidebar portal improves demo UX — same REST APIs underneath"],
        ],
        top=1.35,
        col_widths=[3.2, 5.8],
        font_size=10,
    )

    closing = slide.shapes.add_textbox(Inches(0.6), Inches(5.7), Inches(8.8), Inches(1.3))
    tf = closing.text_frame
    p = tf.paragraphs[0]
    p.text = "Thank You — Questions Welcome"
    p.font.size = Pt(24)
    p.font.bold = True
    p.font.color.rgb = NAVY
    p.alignment = PP_ALIGN.CENTER
    p2 = tf.add_paragraph()
    p2.text = "Documents: Problem Analysis · Use Cases · Test Cases · HLD · POC · README · Swagger UI"
    p2.font.size = Pt(13)
    p2.font.color.rgb = TEAL
    p2.alignment = PP_ALIGN.CENTER


def main():
    prs = Presentation()
    prs.slide_width = Inches(10)
    prs.slide_height = Inches(7.5)

    slide_title(prs)                           # 1
    slide_agenda(prs)                          # 2  Full expectations map
    slide_problem_and_work_distribution(prs)   # 3  §6a
    slide_scope(prs)                           # 4  §1c-e
    slide_solution_overview(prs)               # 5  §6b
    slide_architecture_overview(prs)           # 6  §6c + §4
    slide_tech_stack(prs)                      # 7  §4a-f
    slide_use_cases_tests(prs)                 # 8  §2 + §3
    slide_poc_summary(prs)                     # 9  §5
    slide_poc_demo(prs)                        # 10 §6d
    slide_future_scope(prs)                    # 11 §6e
    slide_qa(prs)                              # 12 §6f

    import os
    out_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), OUTPUT)
    prs.save(out_path)
    print(f"Saved: {out_path}")
    print(f"Slides: {len(prs.slides)}")


if __name__ == "__main__":
    main()

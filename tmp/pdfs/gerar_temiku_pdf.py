from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
from reportlab.lib.pagesizes import A5
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.platypus import (
    BaseDocTemplate,
    Flowable,
    Frame,
    KeepTogether,
    PageBreak,
    PageTemplate,
    Paragraph,
    Spacer,
)


ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "tmp" / "pdfs" / "temiku-nova.md"
OUTPUT = ROOT / "output" / "pdf" / "koru-conto-temiku-o-que-coagulou-e-o-que-ficou.pdf"


CHARCOAL = colors.HexColor("#25232A")
LILAC = colors.HexColor("#8A719E")
COLD_BLUE = colors.HexColor("#79AFC7")
MUTED = colors.HexColor("#746B78")
PAPER = colors.HexColor("#FBF9F7")


class AccentRule(Flowable):
    def __init__(self, width=2.8 * cm, thickness=1.3):
        super().__init__()
        self.width = width
        self.thickness = thickness
        self.height = 0.35 * cm

    def draw(self):
        self.canv.setStrokeColor(COLD_BLUE)
        self.canv.setLineWidth(self.thickness)
        self.canv.line(0, self.height / 2, self.width, self.height / 2)


def parse_source():
    raw = SOURCE.read_text(encoding="utf-8")
    story = []
    paragraph_lines = []

    def flush_paragraph():
        if paragraph_lines:
            text = " ".join(line.strip() for line in paragraph_lines).strip()
            if text:
                story.append(("p", text))
            paragraph_lines.clear()

    for line in raw.splitlines():
        stripped = line.strip()
        if not stripped:
            flush_paragraph()
            continue
        if stripped == "---":
            flush_paragraph()
            story.append(("rule", ""))
        elif stripped.startswith("### "):
            flush_paragraph()
            story.append(("section", stripped[4:].strip()))
        elif stripped.startswith("## "):
            flush_paragraph()
            story.append(("subtitle", stripped[3:].strip()))
        elif stripped.startswith("# "):
            flush_paragraph()
            story.append(("title", stripped[2:].strip()))
        else:
            paragraph_lines.append(stripped)

    flush_paragraph()
    return story


def build_styles():
    styles = getSampleStyleSheet()
    styles.add(
        ParagraphStyle(
            name="KoruBody",
            parent=styles["BodyText"],
            fontName="Times-Roman",
            fontSize=10.5,
            leading=15.5,
            textColor=CHARCOAL,
            alignment=TA_JUSTIFY,
            firstLineIndent=0.35 * cm,
            spaceAfter=0.28 * cm,
            splitLongWords=False,
        )
    )
    styles.add(
        ParagraphStyle(
            name="KoruFirstBody",
            parent=styles["KoruBody"],
            firstLineIndent=0,
        )
    )
    styles.add(
        ParagraphStyle(
            name="KoruSection",
            parent=styles["Heading2"],
            fontName="Helvetica-Bold",
            fontSize=9.2,
            leading=12,
            textColor=LILAC,
            alignment=TA_LEFT,
            spaceBefore=0.4 * cm,
            spaceAfter=0.28 * cm,
            keepWithNext=True,
        )
    )
    styles.add(
        ParagraphStyle(
            name="KoruTitle",
            parent=styles["Title"],
            fontName="Times-Bold",
            fontSize=28,
            leading=32,
            textColor=CHARCOAL,
            alignment=TA_CENTER,
            spaceAfter=0.45 * cm,
        )
    )
    styles.add(
        ParagraphStyle(
            name="KoruSubtitle",
            parent=styles["Normal"],
            fontName="Times-Italic",
            fontSize=13,
            leading=18,
            textColor=MUTED,
            alignment=TA_CENTER,
            spaceAfter=0.65 * cm,
        )
    )
    styles.add(
        ParagraphStyle(
            name="KoruKicker",
            parent=styles["Normal"],
            fontName="Helvetica-Bold",
            fontSize=8,
            leading=10,
            textColor=LILAC,
            alignment=TA_CENTER,
            tracking=1.8,
            spaceAfter=0.55 * cm,
        )
    )
    return styles


def draw_page(canvas, doc):
    canvas.saveState()
    width, height = A5
    canvas.setFillColor(PAPER)
    canvas.rect(0, 0, width, height, stroke=0, fill=1)
    canvas.setStrokeColor(colors.HexColor("#E5DFE8"))
    canvas.setLineWidth(0.45)
    canvas.line(doc.leftMargin, height - 1.02 * cm, width - doc.rightMargin, height - 1.02 * cm)
    canvas.setFont("Helvetica", 7.2)
    canvas.setFillColor(MUTED)
    canvas.drawString(doc.leftMargin, height - 0.78 * cm, "KORÚ")
    canvas.drawRightString(width - doc.rightMargin, 0.72 * cm, f"{doc.page}")
    canvas.setStrokeColor(COLD_BLUE)
    canvas.setLineWidth(0.8)
    canvas.line(doc.leftMargin, 0.95 * cm, doc.leftMargin + 1.15 * cm, 0.95 * cm)
    canvas.restoreState()


def make_pdf():
    styles = build_styles()
    width, height = A5
    doc = BaseDocTemplate(
        str(OUTPUT),
        pagesize=A5,
        leftMargin=1.72 * cm,
        rightMargin=1.72 * cm,
        topMargin=1.48 * cm,
        bottomMargin=1.35 * cm,
        title="Temiku - O que coagulou e o que ficou",
        author="Korú",
        subject="Conto de Temiku",
    )
    frame = Frame(
        doc.leftMargin,
        doc.bottomMargin,
        width - doc.leftMargin - doc.rightMargin,
        height - doc.topMargin - doc.bottomMargin,
        id="story",
        leftPadding=0,
        rightPadding=0,
        topPadding=0.25 * cm,
        bottomPadding=0,
    )
    doc.addPageTemplates([PageTemplate(id="story", frames=[frame], onPage=draw_page)])

    flowables = []
    parsed = parse_source()
    first_body = True

    flowables.extend(
        [
            Spacer(1, 2.35 * cm),
            Paragraph("KORÚ / CONTO", styles["KoruKicker"]),
            Paragraph("TEMIKU", styles["KoruTitle"]),
            Paragraph("O que coagulou e o que ficou", styles["KoruSubtitle"]),
            Spacer(1, 0.35 * cm),
            AccentRule(),
            Spacer(1, 0.55 * cm),
            Paragraph(
                "Uma história sobre aquilo que toma forma, aquilo que permanece e o custo de atravessar uma porta.",
                ParagraphStyle(
                    "CoverNote",
                    parent=styles["KoruSubtitle"],
                    fontSize=9.3,
                    leading=14,
                    textColor=MUTED,
                ),
            ),
            PageBreak(),
        ]
    )

    for kind, text in parsed:
        if kind == "title" or kind == "subtitle":
            continue
        if kind == "section":
            flowables.append(Paragraph(escape(text), styles["KoruSection"]))
            first_body = True
        elif kind == "rule":
            flowables.append(Spacer(1, 0.05 * cm))
        elif kind == "p":
            body_style = styles["KoruFirstBody"] if first_body else styles["KoruBody"]
            flowables.append(Paragraph(escape(text), body_style))
            first_body = False

    doc.build(flowables)


if __name__ == "__main__":
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    make_pdf()
    print(OUTPUT)

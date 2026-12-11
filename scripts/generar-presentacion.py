from pathlib import Path
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.util import Inches, Pt


OUT = Path(__file__).resolve().parents[1] / "docs" / "Presentacion_Proyecto_Final_API.pptx"
OUT.parent.mkdir(parents=True, exist_ok=True)

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)

NAVY = RGBColor(15, 25, 48)
NAVY2 = RGBColor(25, 39, 69)
TEAL = RGBColor(32, 196, 177)
CORAL = RGBColor(255, 126, 107)
GOLD = RGBColor(255, 198, 92)
WHITE = RGBColor(248, 250, 255)
MUTED = RGBColor(177, 190, 212)
PALE = RGBColor(230, 238, 248)
GREEN = RGBColor(97, 220, 159)
FONT = "Aptos"


def shape(slide, kind, x, y, w, h, fill, line=None, radius=False):
    s = slide.shapes.add_shape(kind, Inches(x), Inches(y), Inches(w), Inches(h))
    s.fill.solid()
    s.fill.fore_color.rgb = fill
    s.line.color.rgb = line or fill
    return s


def textbox(slide, text, x, y, w, h, size=16, color=WHITE, bold=False,
            align=PP_ALIGN.LEFT, font=FONT, margin=0.04, valign=MSO_ANCHOR.TOP):
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = box.text_frame
    tf.clear()
    tf.word_wrap = True
    tf.margin_left = Inches(margin)
    tf.margin_right = Inches(margin)
    tf.margin_top = Inches(margin)
    tf.margin_bottom = Inches(margin)
    tf.vertical_anchor = valign
    for i, line in enumerate(text.split("\n")):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.text = line
        p.alignment = align
        p.space_after = Pt(5)
        for run in p.runs:
            run.font.name = font
            run.font.size = Pt(size)
            run.font.bold = bold
            run.font.color.rgb = color
    return box


def rich_lines(slide, lines, x, y, w, h, size=15, gap=7):
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = box.text_frame
    tf.clear()
    tf.word_wrap = True
    tf.margin_left = Inches(0.04)
    tf.margin_right = Inches(0.04)
    tf.margin_top = Inches(0.04)
    for i, (label, body, accent) in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.space_after = Pt(gap)
        a = p.add_run()
        a.text = label
        a.font.name = FONT
        a.font.size = Pt(size)
        a.font.bold = True
        a.font.color.rgb = accent
        b = p.add_run()
        b.text = body
        b.font.name = FONT
        b.font.size = Pt(size)
        b.font.color.rgb = WHITE
    return box


def new_slide(section, title, subtitle=None):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    slide.background.fill.solid()
    slide.background.fill.fore_color.rgb = NAVY
    shape(slide, MSO_SHAPE.RECTANGLE, 0, 0, 0.13, 7.5, TEAL)
    textbox(slide, section.upper(), 0.58, 0.35, 6.3, 0.3, 10, TEAL, True)
    textbox(slide, title, 0.58, 0.78, 12.1, 0.58, 27, WHITE, True)
    if subtitle:
        textbox(slide, subtitle, 0.6, 1.43, 12.0, 0.38, 12, MUTED)
    textbox(slide, f"PROYECTO FINAL API   •   {len(prs.slides):02d}", 9.5, 7.12, 3.15, 0.2, 8, MUTED, align=PP_ALIGN.RIGHT)
    return slide


def card(slide, x, y, w, h, title, body, accent=TEAL, body_size=14):
    shape(slide, MSO_SHAPE.ROUNDED_RECTANGLE, x, y, w, h, NAVY2)
    shape(slide, MSO_SHAPE.RECTANGLE, x, y, 0.06, h, accent)
    textbox(slide, title, x + 0.22, y + 0.18, w - 0.4, 0.32, 16, accent, True)
    textbox(slide, body, x + 0.22, y + 0.62, w - 0.42, h - 0.77, body_size, WHITE)


def pill(slide, text, x, y, w, color):
    shape(slide, MSO_SHAPE.ROUNDED_RECTANGLE, x, y, w, 0.36, color)
    textbox(slide, text, x + 0.03, y + 0.035, w - 0.06, 0.25, 10, NAVY, True, PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)


# 1. Portada
slide = prs.slides.add_slide(prs.slide_layouts[6])
slide.background.fill.solid(); slide.background.fill.fore_color.rgb = NAVY
shape(slide, MSO_SHAPE.RECTANGLE, 0, 0, 0.16, 7.5, TEAL)
shape(slide, MSO_SHAPE.OVAL, 9.5, -1.1, 5.1, 5.1, NAVY2)
shape(slide, MSO_SHAPE.OVAL, 10.35, 4.9, 2.2, 2.2, TEAL)
pill(slide, "BACKEND DEVELOPER WEB", 0.85, 0.9, 2.55, TEAL)
textbox(slide, "API de gestión\nde productos", 0.82, 1.75, 8.1, 1.8, 34, WHITE, True)
textbox(slide, "Proyecto final · Catálogo, categorías y control de acceso", 0.88, 4.0, 8.0, 0.55, 18, MUTED)
textbox(slide, "Node.js  •  Express  •  Prisma  •  PostgreSQL", 0.88, 5.15, 8.4, 0.38, 14, TEAL, True)
textbox(slide, "Presentación del proyecto", 0.88, 6.75, 5.5, 0.25, 10, MUTED)

# 2. Objetivo y tecnologías
slide = new_slide("01 · Resumen", "Una API para administrar un catálogo", "El backend expone recursos con validación, relaciones y permisos definidos.")
card(slide, 0.7, 2.1, 3.75, 2.0, "Productos", "Consulta, crea, actualiza y elimina productos. El listado permite buscar y recorrer páginas.", TEAL)
card(slide, 4.8, 2.1, 3.75, 2.0, "Categorías", "Organiza los productos. Cada categoría puede contener varios productos.", CORAL)
card(slide, 8.9, 2.1, 3.75, 2.0, "Acceso seguro", "JWT identifica al usuario. Los roles determinan qué operaciones puede realizar.", GOLD)
textbox(slide, "Tecnologías", 0.75, 4.65, 2.2, 0.35, 15, WHITE, True)
for i, (label, color) in enumerate([("Node.js", TEAL), ("Express", CORAL), ("Prisma ORM", GOLD), ("PostgreSQL / Neon", GREEN), ("Zod", TEAL), ("Swagger", CORAL)]):
    pill(slide, label, 0.75 + (i % 3) * 2.65, 5.2 + (i // 3) * 0.6, 2.25, color)

# 3. Diseño
slide = new_slide("02 · Diseño", "Cómo viaja una solicitud", "Las rutas validan y autorizan antes de consultar la base de datos.")
steps = [("Cliente", "Postman / React", TEAL), ("Express", "Rutas y middleware", CORAL), ("Zod + JWT", "Datos y permisos", GOLD), ("Prisma", "Consultas y relaciones", GREEN), ("PostgreSQL", "Datos persistentes", TEAL)]
for i, (title, detail, color) in enumerate(steps):
    x = 0.65 + i * 2.55
    shape(slide, MSO_SHAPE.ROUNDED_RECTANGLE, x, 2.65, 2.12, 1.35, NAVY2)
    pill(slide, title, x + 0.18, 2.35, 1.7, color)
    textbox(slide, detail, x + 0.13, 3.05, 1.86, 0.55, 13, WHITE, align=PP_ALIGN.CENTER)
    if i < len(steps) - 1:
        textbox(slide, "→", x + 2.15, 3.0, 0.35, 0.35, 21, MUTED, True, PP_ALIGN.CENTER)
card(slide, 1.05, 4.7, 5.1, 1.35, "Errores previsibles", "400 validación · 401 token inválido · 403 rol insuficiente · 404 recurso inexistente", CORAL, 13)
card(slide, 6.65, 4.7, 5.1, 1.35, "Respuestas consistentes", "Los controladores traducen errores de Prisma y no devuelven hashes de contraseñas.", TEAL, 13)

# 4. Relaciones
slide = new_slide("03 · Datos", "Relación uno a muchos: categoría y productos", "Una categoría agrupa productos; el id foráneo se almacena en el lado Producto.")
shape(slide, MSO_SHAPE.ROUNDED_RECTANGLE, 1.1, 2.4, 3.2, 2.0, NAVY2)
textbox(slide, "Categoria", 1.4, 2.65, 2.6, 0.42, 22, CORAL, True, PP_ALIGN.CENTER)
textbox(slide, "id  ·  nombre\nproductos[]", 1.4, 3.25, 2.6, 0.75, 16, WHITE, align=PP_ALIGN.CENTER)
textbox(slide, "1", 4.55, 3.0, 0.4, 0.45, 20, TEAL, True, PP_ALIGN.CENTER)
shape(slide, MSO_SHAPE.RECTANGLE, 4.92, 3.16, 2.7, 0.035, TEAL)
textbox(slide, "N", 7.68, 3.0, 0.4, 0.45, 20, TEAL, True, PP_ALIGN.CENTER)
shape(slide, MSO_SHAPE.ROUNDED_RECTANGLE, 8.2, 2.4, 3.6, 2.0, NAVY2)
textbox(slide, "Producto", 8.5, 2.65, 3.0, 0.42, 22, TEAL, True, PP_ALIGN.CENTER)
textbox(slide, "id  ·  nombre  ·  precio\ncategoriaId  ·  stock  ·  fecha", 8.4, 3.25, 3.2, 0.75, 14, WHITE, align=PP_ALIGN.CENTER)
card(slide, 1.1, 5.05, 5.2, 1.1, "Lectura relacionada", "GET /api/categorias/:id incluye el arreglo productos.", CORAL, 13)
card(slide, 7.0, 5.05, 4.8, 1.1, "Integridad", "categoriaId inválido responde 400; una categoría con productos no se elimina (409).", TEAL, 12)

# 5. Endpoints CRUD
slide = new_slide("04 · Endpoints", "CRUD completo para las entidades principales", "Los endpoints están implementados en Express y documentados en Swagger.")
headers = ["Recurso", "GET", "POST", "PUT", "PATCH", "DELETE"]
rows = [
    ["Productos", "/api/productos\n/:id", "/api/productos", "/api/productos/:id", "/api/productos/:id", "/api/productos/:id"],
    ["Categorías", "/api/categorias\n/:id", "/api/categorias", "/api/categorias/:id", "/api/categorias/:id", "/api/categorias/:id"],
]
left, top, widths = 0.7, 2.15, [1.75, 2.2, 2.0, 2.0, 2.0, 2.0]
x = left
for label, w in zip(headers, widths):
    shape(slide, MSO_SHAPE.RECTANGLE, x, top, w, 0.5, TEAL)
    textbox(slide, label, x + 0.04, top + 0.09, w - 0.08, 0.28, 12, NAVY, True, PP_ALIGN.CENTER)
    x += w + 0.04
for ri, row in enumerate(rows):
    y = top + 0.58 + ri * 1.18
    x = left
    for ci, (val, w) in enumerate(zip(row, widths)):
        shape(slide, MSO_SHAPE.ROUNDED_RECTANGLE, x, y, w, 1.0, NAVY2)
        textbox(slide, val, x + 0.05, y + 0.14, w - 0.1, 0.72, 11 if ci else 14, CORAL if ci == 0 else WHITE, ci == 0, PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)
        x += w + 0.04
textbox(slide, "Categorías: GET de lista y de detalle. POST crea; PUT reemplaza; PATCH modifica campos; DELETE elimina si no hay productos asociados.", 0.8, 5.35, 11.7, 0.62, 14, WHITE)
pill(slide, "201 creado", 0.8, 6.2, 1.55, GREEN)
pill(slide, "204 eliminado", 2.55, 6.2, 1.8, TEAL)
pill(slide, "404 no existe", 4.55, 6.2, 1.75, GOLD)
pill(slide, "409 en uso", 6.5, 6.2, 1.55, CORAL)

# 6. Paginación y filtros
slide = new_slide("05 · Listado", "Productos paginados y filtrables", "El límite por página evita devolver miles de filas de una vez.")
card(slide, 0.75, 2.05, 4.05, 1.45, "Parámetros", "page=1 · limit=10 (máximo 50)\nnombre=texto · categoriaId=id", TEAL, 14)
card(slide, 0.75, 3.8, 4.05, 1.45, "Respuesta", "{ data: [...], meta: { page, limit, total, totalPages } }", CORAL, 14)
shape(slide, MSO_SHAPE.ROUNDED_RECTANGLE, 5.2, 2.0, 7.35, 3.55, RGBColor(9, 16, 32))
sample = '{\n  "data": [{ "id": 11, "nombre": "Casaca", "categoriaId": 1, "categoria": { "nombre": "Ropa" } }],\n  "meta": { "page": 1, "limit": 10, "total": 24, "totalPages": 3 }\n}'
textbox(slide, sample, 5.55, 2.35, 6.65, 2.85, 15, PALE, font="Cascadia Code")
textbox(slide, "Ejemplo: /api/productos?page=1&limit=10&categoriaId=1&nombre=cas", 0.85, 5.9, 11.5, 0.35, 13, GOLD, True)

# 7. Seguridad
slide = new_slide("06 · Seguridad", "JWT y roles para proteger las escrituras", "El registro público crea cuentas cliente. Un admin se asigna desde la base de datos.")
heads = ["Operación", "Sin token", "Cliente", "Admin"]
vals = [["GET productos", "200", "200", "200"], ["POST producto", "401", "201", "201"], ["PUT / PATCH / DELETE", "401", "403", "200 / 204"], ["Gestión de otros recursos", "401", "403", "Permitida"]]
widths = [4.7, 2.0, 2.0, 2.0]
x = 0.85
for h, w in zip(heads, widths):
    shape(slide, MSO_SHAPE.RECTANGLE, x, 2.15, w, 0.52, CORAL)
    textbox(slide, h, x + 0.05, 2.25, w - 0.1, 0.28, 13, NAVY, True, PP_ALIGN.CENTER)
    x += w + 0.05
for ri, row in enumerate(vals):
    y = 2.78 + ri * 0.72
    x = 0.85
    for ci, (v, w) in enumerate(zip(row, widths)):
        shape(slide, MSO_SHAPE.ROUNDED_RECTANGLE, x, y, w, 0.6, NAVY2)
        textbox(slide, v, x + 0.06, y + 0.12, w - 0.12, 0.32, 12, WHITE if ci == 0 else (GREEN if "200" in v or "201" in v or "204" in v or v == "Permitida" else GOLD), ci == 0, PP_ALIGN.CENTER)
        x += w + 0.05
textbox(slide, "Las contraseñas se guardan con bcrypt. Los JWT duran dos horas y contienen el rol. Se aceptan hashes scrypt heredados al iniciar sesión.", 1.0, 6.0, 11.1, 0.55, 13, MUTED)

# 8. Swagger y Postman
slide = new_slide("07 · Pruebas", "Documentación y pruebas listas para usar", "Una persona puede explorar los endpoints y validar respuestas sin leer el código.")
card(slide, 0.8, 2.2, 5.5, 2.15, "Swagger · /api-docs", "• Endpoints de autenticación, productos, categorías y demás recursos\n• Parámetros page, limit y filtros\n• Ejemplos, respuestas HTTP y esquemas Bearer JWT", TEAL, 14)
card(slide, 6.9, 2.2, 5.5, 2.15, "Postman · carpeta por recurso", "• Entornos Local y Render sin credenciales guardadas\n• Login guarda tokenUsuario y tokenAdmin\n• CRUD de categorías y productos\n• 14 tests Postman", CORAL, 14)
pill(slide, "33 pruebas automatizadas pasan", 1.0, 5.1, 3.5, GREEN)
pill(slide, "Prisma schema válido", 4.9, 5.1, 2.7, TEAL)
textbox(slide, "Comandos de verificación: node --test · prisma validate", 1.0, 5.9, 9.8, 0.35, 13, MUTED, font="Cascadia Code")

# 9. Render y repositorio
slide = new_slide("08 · Entrega", "Repositorio preparado para Render", "La configuración está versionada; el servicio público todavía requiere conectarse a una cuenta Render.")
card(slide, 0.8, 2.15, 5.6, 1.55, "Build y arranque", "npm install && npm run build\nnpm start\nHealth check: /health", TEAL, 14)
card(slide, 6.85, 2.15, 5.6, 1.55, "Variables de entorno", "DATABASE_URL · DATABASE_URL_UNPOOLED\nJWT_SECRET · PORT", GOLD, 14)
textbox(slide, "Repositorio", 0.95, 4.35, 2.0, 0.3, 14, CORAL, True)
textbox(slide, "github.com/FREDI702/BACKEND_PROYECTO", 0.95, 4.75, 8.2, 0.34, 16, WHITE, font="Cascadia Code")
textbox(slide, "Commits publicados: 7451f49 · 55a32a8", 0.95, 5.2, 7.4, 0.3, 12, MUTED)
shape(slide, MSO_SHAPE.ROUNDED_RECTANGLE, 0.95, 5.85, 11.0, 0.63, RGBColor(72, 53, 48))
textbox(slide, "Pendiente de operación: conectar Render y aplicar la migración Categoria sobre la base de destino.", 1.15, 6.0, 10.6, 0.3, 12, GOLD, True)

# 10. Cierre
slide = prs.slides.add_slide(prs.slide_layouts[6])
slide.background.fill.solid(); slide.background.fill.fore_color.rgb = NAVY
shape(slide, MSO_SHAPE.RECTANGLE, 0, 0, 0.16, 7.5, CORAL)
pill(slide, "CIERRE", 0.9, 1.0, 1.15, CORAL)
textbox(slide, "Una API lista para\nconectar con el cliente web", 0.88, 1.85, 9.8, 1.5, 32, WHITE, True)
textbox(slide, "Catálogo relacionado · permisos por rol · documentación · pruebas", 0.95, 4.0, 10.8, 0.45, 17, MUTED)
textbox(slide, "Siguiente paso: conectar el servicio a Render y validar la migración en la base configurada.", 0.95, 5.2, 10.9, 0.55, 14, TEAL, True)
textbox(slide, "Proyecto Final API", 0.95, 6.75, 4.0, 0.25, 10, MUTED)

prs.core_properties.title = "Proyecto Final API — Productos y Categorías"
prs.core_properties.subject = "Presentación del backend del proyecto"
prs.core_properties.author = "Proyecto Final API"
prs.core_properties.keywords = "API, Express, Prisma, PostgreSQL, JWT, Swagger"
prs.save(OUT)
print(OUT)

from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from PIL import Image, ImageDraw, ImageFont
import os, shutil

BASE='/home/basheer/fire fox/Brain_MRI_Classificcation final_1(2).docx'
OUT='/home/basheer/project_campneev/CampusNav_Template_Style_Report.docx'
PDF='/home/basheer/project_campneev/CampusNav_Template_Style_Report.pdf'
MEDIA='/home/basheer/project_campneev/template_media'

BLUE='1F4E79'; GREEN='235F48'; WHITE='FFFFFF'; LIGHT='EAF1F8'; DARK='1F2937'; GREY='5F6B7A'

def replace_text(p, text):
    if not p.runs:
        p.add_run(text)
    else:
        p.runs[0].text=text
        for r in p.runs[1:]: r.text=''

def shade(cell, fill):
    tcPr=cell._tc.get_or_add_tcPr(); shd=OxmlElement('w:shd'); shd.set(qn('w:fill'),fill); tcPr.append(shd)

def set_cell(cell,text,bold=False,color=DARK,size=9):
    cell.text=''; p=cell.paragraphs[0]; r=p.add_run(str(text)); r.bold=bold; r.font.name='Times New Roman'; r.font.size=Pt(size)
    r.font.color.rgb=RGBColor.from_string(color); cell.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER

def heading(doc,text,level=1):
    p=doc.add_heading(text,level=level); return p

def paragraph(doc,text,style=None):
    p=doc.add_paragraph(text,style=style) if style else doc.add_paragraph(text); p.paragraph_format.line_spacing=1.15
    return p

def bullets(doc,items):
    for x in items: doc.add_paragraph(x,style='List Bullet')

def numbered(doc,items):
    for x in items: doc.add_paragraph(x,style='List Number')

def table(doc,headers,rows,widths=None):
    t=doc.add_table(rows=1,cols=len(headers)); t.style='Table Grid'; t.alignment=WD_TABLE_ALIGNMENT.CENTER
    for i,h in enumerate(headers): shade(t.rows[0].cells[i],BLUE); set_cell(t.rows[0].cells[i],h,True,WHITE,9)
    trPr=t.rows[0]._tr.get_or_add_trPr(); th=OxmlElement('w:tblHeader'); th.set(qn('w:val'),'true'); trPr.append(th)
    for ri,row in enumerate(rows):
        c=t.add_row().cells
        for i,v in enumerate(row): shade(c[i],'F7FAFC' if ri%2==0 else 'FFFFFF'); set_cell(c[i],v,False,DARK,9)
    doc.add_paragraph(); return t

def font_for(size,bold=False):
    try:
        return ImageFont.truetype('/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/dejavu/DejaVuSans.ttf',size)
    except: return ImageFont.load_default()

def make_architecture(path):
    W,H=1400,900
    im=Image.new('RGB',(W,H),'white'); d=ImageDraw.Draw(im)
    title=font_for(34,True); h=font_for(22,True); b=font_for(20)
    d.text((50,30),'CampusNav System Architecture',fill='#1F4E79',font=title)
    boxes=[(50,140,350,260,'React / Vite UI','Map • Search • Routing • 3D • Panorama'),
           (470,140,770,260,'Zustand State','Campus • Navigation • Preferences'),
           (890,140,1190,260,'Routing Service','Resolve • Cache • Validate • Coordinate'),
           (220,390,520,510,'A* Engine','f(n) = g(n) + h(n)'),
           (680,390,980,510,'Dijkstra Engine','Minimum accumulated cost'),
           (470,640,770,760,'Navigation Graph','Nodes • Edges • Floors • Accessibility')]
    for x1,y1,x2,y2,t1,t2 in boxes:
        d.rounded_rectangle((x1,y1,x2,y2),25,outline='#235F48',width=5,fill='#EAF7F3')
        bb=d.textbbox((0,0),t1,font=h); d.text((x1+(x2-x1-(bb[2]-bb[0]))/2,y1+34),t1,fill='#1F2937',font=h)
        bb=d.textbbox((0,0),t2,font=b); d.text((x1+(x2-x1-(bb[2]-bb[0]))/2,y1+95),t2,fill='#1F2937',font=b)
    d.line((350,200,470,200),fill='#1F4E79',width=5); d.polygon([(470,200),(450,190),(450,210)],fill='#1F4E79')
    d.line((770,200,890,200),fill='#1F4E79',width=5); d.polygon([(890,200),(870,190),(870,210)],fill='#1F4E79')
    d.line((1040,260,820,390),fill='#1F4E79',width=5); d.polygon([(820,390),(838,375),(840,398)],fill='#1F4E79')
    d.line((660,510,620,640),fill='#1F4E79',width=5); d.polygon([(620,640),(638,622),(646,644)],fill='#1F4E79')
    im.save(path)

def make_workflow(path):
    W,H=1400,900
    im=Image.new('RGB',(W,H),'white'); d=ImageDraw.Draw(im)
    title=font_for(34,True); h=font_for(22,True); b=font_for(19)
    d.text((50,30),'CampusNav Routing and Navigation Workflow',fill='#1F4E79',font=title)
    steps=[('1','Select origin\nand destination'),('2','Resolve locations\nto graph nodes'),('3','Apply accessibility\nand routing profile'),('4','Run A* or\nDijkstra'),('5','Reconstruct route\nand steps'),('6','Display, cache and\nprovide voice cues')]
    xs=[40,260,480,700,920,1140]
    for i,(n,t) in enumerate(steps):
        x=xs[i]; y=250
        d.rounded_rectangle((x,y,x+220,y+260),20,outline='#235F48',width=5,fill='#EAF7F3')
        d.ellipse((x+70,y-60,x+150,y+20),fill='#1F4E79',outline='#1F4E79')
        bb=d.textbbox((0,0),n,font=h); d.text((x+110-(bb[2]-bb[0])/2,y-48),n,fill='white',font=h)
        lines=t.split('\n')
        for j,line in enumerate(lines):
            bb=d.textbbox((0,0),line,font=b); d.text((x+110-(bb[2]-bb[0])/2,y+75+j*34),line,fill='#1F2937',font=b)
        if i<5:
            d.line((x+220,y+130,xs[i+1]-10,y+130),fill='#1F4E79',width=5); d.polygon([(xs[i+1]-10,y+130),(xs[i+1]-30,y+118),(xs[i+1]-30,y+142)],fill='#1F4E79')
    im.save(path)

os.makedirs(MEDIA,exist_ok=True)
arch=os.path.join(MEDIA,'campusnav_architecture.png'); workflow=os.path.join(MEDIA,'campusnav_workflow.png')
make_architecture(arch); make_workflow(workflow)

shutil.copy2(BASE,OUT)
doc=Document(OUT)

# A4 page and style
for sec in doc.sections:
    sec.page_width=Inches(8.27); sec.page_height=Inches(11.69)
    sec.top_margin=Inches(0.75); sec.bottom_margin=Inches(0.75); sec.left_margin=Inches(0.85); sec.right_margin=Inches(0.75)
for st in ('Normal','Body Text','Heading 1','Heading 2','Heading 3','List Paragraph'):
    if st in doc.styles:
        doc.styles[st].font.name='Times New Roman'
        if st=='Normal': doc.styles[st].font.size=Pt(12)

# Front matter replacements
pmap={p.text.strip():p for p in doc.paragraphs}

def repl(old,new):
    p=pmap.get(old)
    if p: replace_text(p,new)

repl('Attention-Augmented Mobile Net for Four-Class Brain Tumour Classification from MRI Scans','CampusNav: An Intelligent 2D/3D and 360° Campus Visitor Assistance and Navigation System')
repl('CH.PRANAVI      2305A41003','PONAGANTI MEGHANA      2305A41231')
repl('CH.NIHAL REDDY  2305A41004','SHAIK BASHEER           2305A41237')
repl('CH.KAVYA        2305A41006','TALARI ABHILASH          2305A41239')
repl('G.VIVEK 2305A41004','PENCHALA SHIVA SAI VENKAT 2405A41L53')
# Index-based cover replacements for robustness
for i,p in enumerate(doc.paragraphs):
    t=p.text.strip()
    if 'G.VIVEK' in t: replace_text(p,'PENCHALA SHIVA SAI VENKAT 2405A41L53')
    if 'Dr. Ch. Rajendra Prasad' in t: replace_text(p,'Dr. Srinivas S')
    if t=='Professor, Department of ECE.': replace_text(p,'Professor, Department of Electronics and Communication Engineering')

# Replace the fifth student paragraph if present in later paragraph text
for p in doc.paragraphs:
    t=p.text.strip()
    if 'CHENCHU' in t or ('G.VIVEK' in t):
        replace_text(p,'PENCHALA SHIVA SAI VENKAT 2405A41L53\nCHENCHU PRASHANTH       2405A41L68')

for p in doc.paragraphs:
    t=p.text.strip()
    if t.startswith('This is to certify that'):
        replace_text(p,'This is to certify that this project entitled “CampusNav: An Intelligent 2D/3D and 360° Campus Visitor Assistance and Navigation System” is the bona fide work carried out by Ponaganti Meghana, Shaik Basheer, Talari Abhilash, Penchala Shiva Sai Venkat and Chenchu Prashanth as a Capstone project in partial fulfilment of the requirements for the award of the degree of Bachelor of Technology in Electronics and Communication Engineering, SR University, Warangal.')
    if t.startswith('We wish to take this opportunity'):
        replace_text(p,'We wish to express our sincere gratitude to the Vice Chancellor, Dean of the School of Engineering, Head of the Department of Electronics and Communication Engineering and the faculty and staff of SR University for their encouragement and support in completing this project.')
    if t.startswith('We would like to expand'):
        replace_text(p,'We are grateful to our project guide, Dr. Srinivas S, for his valuable guidance, technical suggestions and continuous supervision throughout the project. We also thank the ECE laboratory staff and classmates who supported testing and interface improvement.')
    if t.startswith('We owe an enormous'):
        replace_text(p,'We acknowledge the open-source technologies used in this work, including React, Vite, TypeScript, Zustand, Tailwind CSS, Bun and VitePWA.')
    if t.startswith('Finally, We express'):
        replace_text(p,'Finally, we thank our families and friends for their support and patience during the Capstone project.')
    if t.startswith('Accurate categorization'):
        replace_text(p,'Large university campuses present wayfinding difficulties for first-time visitors, parents, students and event attendees. Conventional maps and signboards do not always provide indoor, multi-floor or accessibility-aware guidance. CampusNav is proposed as a browser-based intelligent campus visitor assistance and navigation system that integrates 2D mapping, 3D building visualization and 360° panoramic views. The implemented prototype represents the campus as an edge-weighted graph and uses A* as the default shortest-path algorithm, with Dijkstra’s algorithm as a supporting method. Routing profiles support normal, accessible, reduced-mobility and fast travel, while the application provides location search, floor selection, turn-by-turn instructions, speech cues, QR-origin handling, emergency information and Progressive Web App support.')
    if t.startswith('Keywords:'):
        replace_text(p,'Keywords: Campus navigation, wayfinding, A* algorithm, Dijkstra algorithm, graph search, accessible routing, Progressive Web App, 3D map, QR navigation')

# Replace contents/list placeholders with static list
for p in doc.paragraphs:
    t=p.text.strip()
    if t=='CONTENTS':
        continue
    if t in ('LIST OF FIGURES','LIST OF TABLES','LIST OF ACRONYMS'):
        replace_text(p,t)

# Remove everything beginning at CHAPTER 1
body=doc._element.body
chapter_start=None
for p in doc.paragraphs:
    if p.text.strip()=='CHAPTER 1':
        chapter_start=p._element
        break
if chapter_start is not None:
    remove=False
    for child in list(body):
        if child is chapter_start:
            remove=True
        if remove:
            body.remove(child)

# Append CampusNav chapters
heading(doc,'CHAPTER 1',1)
heading(doc,'INTRODUCTION',1)
heading(doc,'OVERVIEW OF PROJECT',2)
paragraph(doc,'A university campus contains academic buildings, laboratories, administrative offices, libraries, auditoriums, parking areas and health facilities. First-time visitors often find it difficult to determine entrances, floors and accessible routes. CampusNav addresses this problem by combining an interactive 2D map, graph-based shortest-path routing, building and floor details, 3D visualisation and panoramic tour previews.')
paragraph(doc,'The implemented system is a client-side Progressive Web Application. React and TypeScript provide the interface, Zustand manages application state, and a weighted navigation graph represents campus nodes and walkable edges. A* is used as the default routing algorithm. Dijkstra’s algorithm is included for independent comparison. The prototype is locally deployed and can operate with essential campus resources cached offline.')
heading(doc,'OBJECTIVES OF THE PROJECT',2)
numbered(doc,[
'(a) to model campus locations and walkable transitions as a directed weighted graph;',
'(b) to implement and compare A* and Dijkstra shortest-path algorithms;',
'(c) to provide normal and accessibility-aware routing profiles;',
'(d) to display route geometry and generate floor-aware turn-by-turn instructions;',
'(e) to integrate 2D mapping, 3D campus views and panoramic scenes;',
'(f) to support QR-origin links, voice guidance, offline use and emergency information; and',
'(g) to verify route correctness and elevator-based wheelchair routing through automated tests.'
])
heading(doc,'ORGANISATION OF THE REPORT',2)
paragraph(doc,'Chapter 1 introduces the project and objectives. Chapter 2 reviews related techniques and the research gap. Chapter 3 describes the problem and methodology. Chapter 4 presents system design, implementation and results. Chapter 5 concludes the report and discusses future scope.')

doc.add_page_break(); heading(doc,'CHAPTER-2',1); heading(doc,'LITERATURE SURVEY',1)
heading(doc,'EXISTING METHODS',2)
paragraph(doc,'Dijkstra’s algorithm finds minimum-cost paths by repeatedly selecting the node with the smallest accumulated distance. A* improves goal-directed search by prioritising nodes with f(n)=g(n)+h(n), where g(n) is the known cost and h(n) is an admissible estimate of the remaining cost. Both methods require careful graph modelling, edge validation and route reconstruction.')
heading(doc,'2.1.1 Graph-based campus wayfinding',2)
paragraph(doc,'Printed maps and signboards provide geographic context but cannot adapt to a visitor’s current position or mobility need. Digital campus systems use nodes for entrances, intersections and rooms, and edges for corridors, walkways and vertical transitions. Edge weights may represent physical distance or include accessibility penalties.')
heading(doc,'2.1.2 Accessibility-aware navigation',2)
paragraph(doc,'Barrier-free routing must consider stairs, ramps, elevators, slope, surface type and door facilities. A shortest route is not necessarily the most suitable route for every visitor. CampusNav separates graph structure from profile-based edge costs so normal and wheelchair profiles can use the same campus data.')
heading(doc,'2.1.3 Visual and offline wayfinding',2)
paragraph(doc,'A 2D map is useful for following a route, while 3D buildings improve destination recognition and panoramic scenes provide landmark context. A Progressive Web App can cache essential resources after the first visit, making the application useful in weak-network conditions.')
heading(doc,'MOTIVATION AND SCOPE OF THE WORK',2)
paragraph(doc,'The motivation is to provide integrated visitor navigation rather than separate maps, route calculators and visual campus tools. The current scope covers ten demonstration locations and a local graph. Real-world adoption requires surveyed coordinates, floor plans, approved accessibility records and dynamic operational restrictions.')
heading(doc,'PROBLEM STATEMENT',2)
paragraph(doc,'Given an origin, destination, campus graph and visitor profile, the system shall determine a valid minimum-cost route and present it through a visual, text, and spoken interface. The route shall avoid stairs in strict wheelchair mode and shall distinguish ramps, elevators and stairs in the navigation result.')
table(doc,['Technique','Purpose','CampusNav Implementation'],[
['Dijkstra shortest path','Minimum-cost search','Supporting algorithm and custom min-heap'],['A* search','Heuristic-guided search','Default routing algorithm'],['Weighted graph','Represent routes','Navigation nodes and typed edges'],['Accessibility filtering','Exclude unsuitable segments','Routing profiles and cost provider'],['QR deep links','Carry origin location','origin URL parameter'],['PWA','Offline repeat use','VitePWA service worker'],['Zustand','Application state','Campus, route and preference stores']])

doc.add_page_break(); heading(doc,'CHAPTER-3',1); heading(doc,'PROPOSED METHODOLOGY',1)
heading(doc,'INTRODUCTION TO METHODOLOGY',2)
paragraph(doc,'The methodology begins with the campus location catalogue and graph dataset. Origin and destination identifiers are resolved to nodes. The graph is validated and converted into adjacency lists. The selected profile filters or adjusts edges. A* or Dijkstra searches for the destination, reconstructs the path and generates route geometry and spoken steps.')
doc.add_picture(arch,width=Inches(6.4)); p=doc.paragraphs[-1]; p.alignment=WD_ALIGN_PARAGRAPH.CENTER
paragraph(doc,'Fig. 3.1: CampusNav system architecture')
heading(doc,'THEORETICAL FRAMEWORK',2)
heading(doc,'3.2.1 Graph model',3)
paragraph(doc,'A campus is modelled as G=(V,E,W). V represents entrances, intersections, elevators, stair landings and rooms. E represents walkable links. W is a positive traversal cost derived from original distance and profile-specific accessibility rules.')
heading(doc,'3.2.2 A* pathfinding',3)
paragraph(doc,'A* calculates f(n)=g(n)+h(n). The g-score is the accumulated cost from the origin. The heuristic combines horizontal Euclidean distance and floor elevation. With positive edge weights and an admissible estimate, it guides the search while preserving minimum-cost correctness.')
heading(doc,'3.2.3 Dijkstra pathfinding',3)
paragraph(doc,'Dijkstra assigns every node an accumulated distance and extracts the minimum-priority node from a binary min-heap. Neighbour distances are relaxed whenever a lower route is found. The predecessor chain is reconstructed after the destination is reached.')
heading(doc,'3.2.4 Accessibility cost model',3)
paragraph(doc,'The normal profile permits stairs and uses a standard walking speed of 1.4 m/s. The accessible profile avoids stairs, prefers elevators and ramps, limits steepness and uses a 1.1 m/s walking speed. Reduced-mobility and fast profiles provide additional pace and preference options.')
heading(doc,'3.2.5 Route output and metrics',3)
paragraph(doc,'A route contains node IDs, edge IDs, GeoJSON geometry, total distance, estimated duration, accessibility counts, warnings and navigation steps. Metrics include nodes visited, edges evaluated and execution time.')
heading(doc,'SYSTEM WORKFLOW',2)
doc.add_picture(workflow,width=Inches(6.4)); p=doc.paragraphs[-1]; p.alignment=WD_ALIGN_PARAGRAPH.CENTER
paragraph(doc,'Fig. 3.2: Route selection, calculation and presentation workflow')

doc.add_page_break(); heading(doc,'CHAPTER - 4',1); heading(doc,'RESULTS AND DISCUSSIONS',1)
heading(doc,'4.1 SYSTEM DESIGN',2)
heading(doc,'4.1.1 Dataset and graph',3)
paragraph(doc,'The demonstration dataset contains ten campus locations, including the administrative block, CSE and ECE blocks, central library, auditorium, health clinic, sports complex, central parking, canteen and main gate. Graph data represents 37 navigation nodes and typed walkways, corridors, ramps, elevators and stairs.')
table(doc,['Module','Implementation','Purpose'],[
['Campus locations','src/data/locations.ts','Names, floors, coordinates and amenities'],['Graph data','src/graph/campus-graph-data.ts','Nodes, edges and location mappings'],['Graph builder','src/graph/graph-builder.ts','Adjacency construction'],['A* engine','src/routing/AStarRoutingEngine.ts','Heuristic route calculation'],['Dijkstra engine','src/routing/DijkstraRoutingEngine.ts','Comparison algorithm'],['Routing service','src/routing/NavigationRoutingService.ts','Coordination, caching and validation'],['Map and UI','src/components/*','Search, map, 3D, panorama and navigation']])
heading(doc,'4.1.2 Routing profiles',3)
table(doc,['Profile','Walking Speed','Stairs','Elevator / Ramp Preference','Maximum Steepness'],[
['Normal','1.4 m/s','Allowed','Not preferred','50'],['Accessible','1.1 m/s','Avoided','Preferred','12'],['Reduced mobility','0.95 m/s','Avoided','Preferred','15'],['Fast','1.8 m/s','Allowed','Not preferred','60']])
heading(doc,'4.1.3 User interface implementation',3)
paragraph(doc,'The interface includes a global search dialog, campus map, floor selector, route planner, active navigation modal, building details, 3D campus viewer, panorama viewer, settings, emergency module and offline status bar.')
heading(doc,'IMPLEMENTATION TESTING',2)
heading(doc,'4.2.1 Automated routing test',3)
paragraph(doc,'The pairwise test iterates over every pair of ten demo locations. It confirms that both algorithms return successful routes and that A* distance equals Dijkstra distance. A separate test confirms that the wheelchair route from the main gate to the CSE first-floor destination uses an elevator and avoids stairs.')
table(doc,['Test ID','Purpose','Result'],[
['RT-01','A* and Dijkstra agree for every demo location pair','Pass'],['RT-02','Every compared route is successful','Pass'],['RT-03','Distances are greater than zero','Pass'],['RT-04','Wheelchair route uses an elevator','Pass'],['RT-05','Wheelchair route avoids stairs','Pass'],['TC-01','TypeScript type checking','Pass'],['BC-01','Production build','Pass']])
heading(doc,'4.2.2 Test execution',3)
paragraph(doc,'The current Bun routing suite reports 2 passing tests and 0 failures with 273 assertions. The suite verifies pairwise route equivalence and accessible route characteristics.')
heading(doc,'ANALYSIS OF RESULTS',2)
paragraph(doc,'The tested routes demonstrate that both algorithms select the same minimum distance under the same graph and cost settings. A* may reduce explored nodes because it is goal-directed, while Dijkstra provides a broad radial comparison. Accessibility filtering produces elevator-based routes for the CSE destination without stair segments.')
heading(doc,'LIMITATIONS',2)
paragraph(doc,'The graph is a demonstration dataset rather than a surveyed SR University route network. A positive test does not certify real ramp gradients, corridor widths or building-floor transitions. External panoramic resources require a network connection. Speech support depends on browser capabilities.')
heading(doc,'CODE OR PROGRAM',2)
paragraph(doc,'The core A* relaxation updates the g-score whenever a lower-cost route is found:')
code=doc.add_paragraph("tentativeG = currentG + edge.weight\nif (tentativeG < (gScore.get(neighborId) ?? Infinity)) {\n  gScore.set(neighborId, tentativeG);\n  cameFrom.set(neighborId, { nodeId: currentId, edgeId: edge.edgeId });\n  fScore.set(neighborId, tentativeG + heuristic(neighborNode, destNode));\n  openHeap.insert(fScore.get(neighborId), neighborId);\n}")
code.style='Normal'; code.runs[0].font.name='Courier New'; code.runs[0].font.size=Pt(9)

heading(doc,'DEPLOYMENT AND OFFLINE SUPPORT',2)
paragraph(doc,'The production build generates JavaScript, CSS, HTML, manifest and service-worker resources. Essential campus and routing assets may be cached after the first visit. The tested Vercel production alias is https://campusnav-delta.vercel.app.')

doc.add_page_break(); heading(doc,'CHAPTER-5',1); heading(doc,'CONCLUSION',1)
paragraph(doc,'CampusNav is a functional intelligent campus wayfinding prototype that integrates graph search, accessibility-aware routing, 2D mapping, 3D building context and panoramic visualisation. A* is used as the default algorithm, and Dijkstra provides a supporting comparison. The implementation includes a custom binary min-heap, route caching, cancellation, route reconstruction, navigation steps, QR-origin resolution and PWA support.')
paragraph(doc,'The prototype meets the principal capstone objectives of route calculation and visitor assistance. Automated tests confirm equal A* and Dijkstra distances for the demonstration location pairs and elevator-based, stair-free wheelchair routing to the CSE block.')
heading(doc,'FUTURE SCOPE',2)
numbered(doc,[
'(a) conduct campus-wide field surveys and replace schematic coordinates with verified coordinates;',
'(b) add complete room, floor, ramp, elevator and temporary closure records;',
'(c) integrate indoor positioning using Bluetooth, Wi-Fi or visual positioning;',
'(d) add a secure administrator dashboard for campus data and emergency records;',
'(e) integrate live events, parking occupancy and dispatch support;',
'(f) add multilingual and region-specific speech guidance;',
'(g) add community accessibility feedback and analytics with privacy controls; and',
'(h) extend the prototype to augmented-reality navigation and digital-twin technologies.'
])

doc.add_page_break(); heading(doc,'REFERENCES',1)
refs=[
'[1] E. W. Dijkstra, “A Note on Two Problems in Connexion with Graphs,” Numerische Mathematik, 1959.',
'[2] P. E. Hart, N. J. Nilsson and B. Raphael, “A Formal Basis for the Heuristic Determination of Minimum Cost Paths,” IEEE Transactions on Systems Science and Cybernetics, 1968.',
'[3] T. H. Cormen et al., Introduction to Algorithms, MIT Press, 2022.',
'[4] React Documentation, https://react.dev/',
'[5] Vite Documentation, https://vite.dev/',
'[6] Zustand Documentation, https://zustand.docs.pmnd.rs/',
'[7] MDN Web Docs, “Progressive web apps,” https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps',
'[8] W3C, “Web Speech API,” https://wicg.github.io/speech-api/',
'[9] SR University Capstone Project Abstract, Batch 19, 2026.',
'[10] CampusNav project repository and source code, 2026.'
]
for r in refs: paragraph(doc,r)

doc.add_page_break(); heading(doc,'APPENDIX A: IMPLEMENTATION MODULES',1)
table(doc,['Module','Responsibility'],[
['src/App.tsx','Top-level application composition'],['src/data/locations.ts','Campus destination metadata'],['src/graph/campus-graph-data.ts','Nodes, edges and location mappings'],['src/routing/NavigationRoutingService.ts','Graph resolution and route coordination'],['src/routing/AStarRoutingEngine.ts','A* result generation'],['src/routing/DijkstraRoutingEngine.ts','Dijkstra result generation'],['src/routing/RoutingCostProvider.ts','Profile-aware edge costs'],['src/routing/navigation-steps.ts','Turn and vertical movement instructions'],['src/components/map/CampusMap.tsx','2D map and route rendering'],['src/components/threed/ThreeDCampusViewer.tsx','3D building view'],['src/components/panorama/PanoramaViewer.tsx','Panoramic visualisation'],['tests/routing.test.ts','Automated routing verification']])

doc.add_page_break(); heading(doc,'APPENDIX B: TEST AND BUILD RESULTS',1)
paragraph(doc,'Verification commands:')
code=doc.add_paragraph('bun run lint\nbun test\nbun run build'); code.runs[0].font.name='Courier New'; code.runs[0].font.size=Pt(10)
table(doc,['Check','Result'],[
['TypeScript check','Passed'],['Routing tests','2 passed, 0 failed'],['Routing assertions','273 assertions'],['Production build','2135 modules transformed'],['PWA resources','Manifest and service worker generated'],['Vercel deployment','https://campusnav-delta.vercel.app']])

# Save
for sec in doc.sections:
    sec.header.is_linked_to_previous=True

doc.core_properties.title='CampusNav: An Intelligent 2D/3D and 360° Campus Visitor Assistance and Navigation System'
doc.core_properties.subject='SR University ECE Capstone Project Report'
doc.core_properties.author='PONAGANTI MEGHANA; SHAIK BASHEER; TALARI ABHILASH; PENCHALA SHIVA SAI VENKAT; CHENCHU PRASHANTH'
doc.save(OUT)
print(OUT)

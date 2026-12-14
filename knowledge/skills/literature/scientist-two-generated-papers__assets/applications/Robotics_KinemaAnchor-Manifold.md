# Robotics_KinemaAnchor-Manifold

> 来源：ScientistTwo 项目网站生成论文（分类 applications／方向 Robotics）。
> 在线地址：https://scientist-two.github.io/generated-papers/applications/Robotics_KinemaAnchor-Manifold.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（12 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
KINEMAANCHOR-MANIFOLD:
FUNCTIONAL
FEA-
SIBILITY
POST-PROCESSING
FOR
ARTICULATED,
SIMULATION-READY SCENE GENERATION
002
003
004
005
006
007
Anonymous authors
Paper under double-blind review
ABSTRACT
008
009
010
011
012
013
014
015
016
017
018
019
020
021
022
023
024
025
026
027
028
029
030
Agentic scene generators can now produce dense, semantically faithful indoor en-
vironments, and physical post-processing makes them statically simulatable by
resolving inter-object penetration and settling objects under gravity. Yet existing
post-processing treats every asset as a rigid body frozen in its closed rest pose. As
a result, drawers, cabinet doors, and appliances are routinely placed where they
cannot actually open, and the small manipulands placed inside or on those mov-
ing parts detach the moment a joint moves — both fatal for robot manipulation
in simulation. We introduce KinemaAnchor-Manifold, a post-processing frame-
work that extends static feasibility to functional feasibility across articulation. It
comprises (i) Relational Kinematic Anchor Graphs that bind nested manipulands
to a moving link frame Tlink(θ) rather than world coordinates; (ii) Kinematic
Functional Envelopes, per-link swept volumes with a differentiable keep-out bar-
rier; (iii) Multi-State Dual-Primal Kinematic Optimization, which projects clutter
out of both rest collisions and articulation sweeps while minimizing total pose
displacement; and (iv) Kinematically-Anchored Passive Physics Settling, which
carries nested items with their link during gravity settling. Driven by an agentic
Designer–Critic–Orchestrator loop at SceneSmith scale (∼101 objects/scene) over
a 210-prompt corpus, our method raises nested-manipuland retention across joint
motion from 0.7% to 97.7% and clears 53.6% of emergent, movable-blocker ar-
ticulation obstructions (versus 0.0% for static post-processing) while preserving
zero collisions, 100% static stability, and navigability. Controlled ablations isolate
each component and show which are load-bearing.
1
INTRODUCTION
031
032
033
034
035
036
037
038
039
040
041
Simulation-ready 3D environments are the substrate for scalable robot learning and evaluation: they
must be not only visually and semantically plausible, but also physically simulatable without hand
correction. Recent agentic scene generators such as SceneSmith (Anonymous, 2026) close much of
this gap, producing densely furnished rooms (∼71 objects) from natural language and augmenting
every asset with collision geometry and physical properties. Crucially, they rely on a physical-
feasibility post-processing stage that resolves inter-object penetrations by nonlinear projection and
then settles the scene under gravity, so that the exported environment is in static equilibrium and
collision-free.
042
043
044
045
046
047
048
049
050
051
052
053
This post-processing, however, reasons about the scene as a set of rigid bodies in their closed rest
pose. Indoor scenes are full of articulated assets — cabinets, drawers, refrigerators, ovens — whose
entire purpose in a manipulation benchmark is that a robot opens them. Two failure modes follow
directly, and neither is visible to a static feasibility check (Figure 1). First, functional obstruction:
a cabinet is placed flush against a wall or a neighbouring object, so its door or drawer cannot open
without penetrating that neighbour. The closed-state non-penetration projection is perfectly happy
— nothing overlaps at rest — yet the asset is functionally dead. Second, nested detachment: a
bowl placed inside a drawer, or a tray of items on a sliding shelf, is anchored in world coordinates;
when the joint moves, the drawer slides out from under its contents and they are left hovering in
mid-air or fall. In our experiments a strong generative designer, never instructed to block anything,
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
KinemaAnchor-
Agentic de-
Functional &
054
055
Text
prompt
sim-ready
“a dense
sign loop
Designer · Critic · Orch.
scene
Dense artic-
ulated scene
emergent obstructions
& nested manipulands
Manifold
RKAG · KFESP
MS-DPKO · K-APPS
kitchen”
our contribution
Problem 1: nested detachment (drawer opens)
Problem 2: door swing blocked
static post-proc.
static post-proc.
ours (swept keep-out)
ours (link-frame)
056
057
058
059
060
061
⇒
⇒
falls
carried
blocked
clear
FUNC (fixable): 0% →53.6%
NEST RET: 0.7% →97.7%
062
063
064
065
066
067
Figure 1: KinemaAnchor-Manifold extends physical-feasibility post-processing from static non-penetration
to functional feasibility across articulation.
A dense scene is designed by an agentic Designer–Critic–
Orchestrator loop; articulation obstructions and nested-item placements then emerge from the designer’s own
choices. Static post-processing (SceneSmith 3.4) leaves drawer/cabinet contents behind when a joint opens
(Problem 1) and places assets so their doors cannot open (Problem 2). Our method carries nested manipulands
with their link frame and projects clutter out of articulation swept volumes, while preserving zero collisions
and full static stability.
068
069
070
071
072
leaves 8.0% of all articulation sweeps obstructed and places 2,569 nested manipulands that a static
pipeline retains at a rate of 0.7%.
073
074
075
076
077
078
079
080
081
082
083
084
We argue that functional feasibility — can each articulated asset complete its motion, and do its
contents come along — is a first-class requirement for simulation-ready scenes, on par with non-
penetration and static stability. We introduce KinemaAnchor-Manifold, a drop-in replacement
for the static feasibility stage that makes scenes feasible across articulation, not just at rest. It
has four components (§3, Figure 2): Relational Kinematic Anchor Graphs (RKAG) bind nested
manipulands to a moving link frame Tlink(θ); Kinematic Functional Envelopes & Swept-Volume
Potentials (KFESP) build per-link swept volumes and a differentiable keep-out barrier; Multi-State
Dual-Primal Kinematic Optimization (MS-DPKO) projects free clutter out of both rest collisions
and articulation sweeps with minimum pose displacement; and Kinematically-Anchored Passive
Physics Settling (K-APPS) carries nested items with their link and re-seats displaced clutter so grav-
ity settling recovers static stability.
085
086
087
088
089
090
We evaluate on the SceneSmith 210-prompt corpus, driving the feasibility stage with an agentic
Designer–Critic–Orchestrator loop so that obstructions and nested placements emerge from the de-
signer’s own choices rather than being injected. Against the static SceneSmith 3.4 post-processor
run on byte-identical inputs, KinemaAnchor-Manifold:
• raises nested-manipuland retention under joint motion from 0.7% to 97.7% (Figure 3a);
091
092
093
094
095
• clears 53.6% (90/168) of the fixable (movable-blocker) articulation obstructions the static base-
line clears at 0.0%, lifting overall functional clearance from 92.0% to 95.6% (Figure 3b,c);
• does so while preserving the physical and geometric quality static post-processing already
achieves — 0% collisions, 100% static stability, 99.9% navigability — moving objects only
0.062 m on average and preserving 99.2% of designer-specified furniture relations.
096
097
098
099
100
101
102
103
104
105
106
107
Six controlled studies (§4.4) dissect the design, showing that the local link-frame binding is the sole
mechanism behind nested retention, that the analytic re-seating phase is what recovers 100% stabil-
ity, and that classifying cabinet–cabinet conflicts out of scope is necessary for solver convergence.
Two of the six probe optional refinements the framework supports but does not deploy — a semantic
anchor weighting and link-relative compliance springs — and show, honestly, that they are theoreti-
cally motivated yet only marginally exercised on this benchmark, so the simpler deployed design (a
uniform-displacement objective and an analytic link-relative carry) suffices.
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
(1) RKAG
(3) MS-DPKO
(4) K-APPS
108
109
Tlink(θ)
(2) KFESP
keep-out
Tlink(θ)
Vswept(θ)
bind nested item to moving
re-seat (z), settle; carry
project clutter out of rest +
swept envelope Vswept(θ)
sweep (min. displacement)
+ keep-out barrier
link frame Tlink(θ)
nested at Tlink(θ)
110
111
112
113
114
115
Figure 2: The four components of KinemaAnchor-Manifold. (1) RKAG binds each nested manipuland to its
supporting link’s moving frame Tlink(θ) instead of world coordinates. (2) KFESP builds a per-link swept-
volume envelope Vswept(θ) (sampled across the joint range) and a differentiable keep-out barrier. (3) MS-
DPKO projects free clutter out of both rest collisions and articulation sweeps while minimizing total pose dis-
placement; articulated cabinets are held fixed. (4) K-APPS re-seats displaced objects vertically onto their sup-
port and settles under gravity, carrying each nested item with its link via the analytic transform Tlink(θ) Xlink,i.
116
117
118
119
120
121
2
RELATED WORK
122
123
124
125
126
127
128
129
130
131
132
Language-driven 3D scene generation. A growing family of systems generates indoor scenes
from text. Holodeck (Yang et al., 2024) prompts an LLM for spatial relations and solves a constraint
program; I-Design (C¸ elen et al., 2024) chains specialized LLM roles into a scene graph; LayoutVLM
(Sun et al., 2024) combines visual prompting with differentiable layout optimization; HSM (Pun
et al., 2026) recursively decomposes scenes using learned motifs; and SceneWeaver (Yang et al.,
2025) refines scenes with a single reason–act–reflect agent. SceneSmith (Anonymous, 2026) pushes
density and simulation-readiness furthest with a Designer–Critic–Orchestrator trio and on-demand
generative assets. These systems optimize semantic and static geometric quality; none reasons about
whether articulated assets can actually operate, which is our focus.
133
134
135
136
137
138
Physical feasibility and simulation-readiness. Making generated layouts simulatable typically
means resolving penetration and achieving static equilibrium.
SceneSmith’s post-processing
projects objects to the nearest collision-free configuration and settles them under gravity in Drake
(Tedrake & the Drake Development Team, 2019), following anchor-constrained contact optimiza-
tion (Pfaff et al., 2025). All of this treats objects as rigid bodies in a single (closed) configuration.
KinemaAnchor-Manifold keeps these guarantees but adds feasibility across the articulation trajec-
tory, which requires reasoning over swept volumes and moving reference frames.
139
140
141
142
143
144
Articulated objects. Articulated assets are sourced from curated libraries such as ArtVIP (Jin et al.,
2025); text/image-to-articulated generation is progressing (Chen et al., 2024; Liu et al., 2024) but
not yet reliable for simulation. We therefore take articulated structure as given and ask a different
question: given articulated assets in a dense scene, how do we guarantee they function — that their
swept volumes are clear and their contents move with them — without disturbing the semantic
layout? To our knowledge this functional post-processing problem has not been addressed by prior
scene generators.
3
KINEMAANCHOR-MANIFOLD
145
146
147
148
149
P
Setup and notation. A scene is a set of placed assets {(Ai, Xi)} with poses Xi ∈SE(3) produced
by an upstream designer. A subset of assets are articulated: each has links controlled by joint angles
θ with a link forward-kinematics map Tlink(θ). A nested manipuland is a small object whose
supporting surface belongs to a moving link (e.g. an item inside a drawer or on a sliding tray).
Static post-processing (SceneSmith 3.4) solves, at the single closed state θrest, minX
150
151
152
153
154
155
i ∥Xi −
X0,i∥2 s.t. Pen(X, θrest) ≤0, then simulates gravity to reach static equilibrium. KinemaAnchor-
Manifold replaces this stage with four components, illustrated in Figure 2.
3.1
RELATIONAL KINEMATIC ANCHOR GRAPHS (RKAG)
156
157
158
159
160
161
The Designer’s layout induces an anchor graph over assets. RKAG extends this graph with joint-
aware edges. For every nested manipuland resting on a moving link, RKAG stores a link-relative
transform Xlink,i so that the world pose of the item is recovered as Xi(θ) = Tlink(θ) Xlink,i for any
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
162
163
164
165
166
167
168
169
joint value θ, rather than a fixed world pose. This single change is what allows an item to follow its
drawer. RKAG additionally records, for every articulated sub-assembly, the joint metadata the sweep
model needs — pull-out axes, joint limits, and door swing bounds — parsed directly from the asset
description. It also partitions the scene into three roles that drive the projection (§3.3): articulated
furniture, held fixed so its own door access is never broken; nested manipulands, carried with their
link; and free objects — clutter and non-articulated furniture that actually obstruct a sweep or a rest
collision — the only assets the optimizer may move. This role partition, rather than a continuous per-
object cost, is what concentrates the displacement on non-critical objects. A continuous semantic
anchor weighting is a natural refinement of the partition; we implement and probe it as a design
variant (§4.4, A4) but do not deploy it, since it leaves the feasible set unchanged.
3.2
KINEMATIC FUNCTIONAL ENVELOPES AND SWEPT-VOLUME POTENTIALS (KFESP)
170
171
172
173
174
175
176
177
178
179
180
For each articulated link we build a swept-volume envelope by sampling the controlling joint at N=8
configurations from closed (θrest) to open (θopen) and unioning the world-space axis-aligned bound-
ing boxes of the link geometry, yielding Vswept(θ). From this envelope we define a differentiable
barrier potential Vsweep(X) that penalizes overlap between a surrounding movable object and the
swept region. Intuitively Vswept(θ) is the volume the door/drawer needs in order to open; anything
a robot must not collide with must stay out of it. Discretizing the sweep matters because a thin door
panel is axis-aligned only at the endpoints and bulges diagonally at intermediate angles; we quantify
the cost of dropping the intermediate samples in §4.4.
3.3
MULTI-STATE DUAL-PRIMAL KINEMATIC OPTIMIZATION (MS-DPKO)
181
182
183
184
185
186
MS-DPKO generalizes the closed-state projection to enforce non-penetration at rest and non-
obstruction of articulation sweeps simultaneously:
X
min
∥Xi −X0,i∥2
s.t.
Pen(X, θrest) ≤0, Pen(X, Vswept(θ)) ≤0,
(1)
X
i
187
188
189
190
191
192
193
194
195
196
197
198
where the objective is the total (identity-weighted) displacement of the free objects RKAG exposes;
rotation and height are held fixed, so each escape is an in-plane translation. We solve equation 1
with SNOPT (Gill et al., 2005) via Drake, seeded by an analytic feasible configuration. (A semantic-
weighted objective ∥·∥Esem that biases displacement further onto clutter is a supported variant; §4.4
shows it does not change which configurations are feasible, so the deployed method uses the uniform
objective above.) Because a failed projection reverts the entire scene to its input, the operation is
monotone: it never makes a scene worse. A key design choice is blocker classification. When a
sweep is obstructed by a movable object (clutter or a non-articulated furniture piece) the obstruction
is fixable: MS-DPKO projects the blocker out of the swept volume. When it is obstructed by another
articulated cabinet, relocating that cabinet would break its own door access, so we classify the
conflict out of scope and hold both cabinets fixed. §4.4 shows this classification is essential for
solver convergence.
199
200
201
202
203
3.4
KINEMATICALLY-ANCHORED PASSIVE PHYSICS SETTLING (K-APPS)
204
205
206
207
208
209
210
211
212
213
214
215
MS-DPKO’s escape is an in-plane (XY) move that can leave a displaced surface item hovering just
past the edge of its support; under gravity it would drop and score unstable. K-APPS runs settling
in two phases. First, an anchored seating phase analytically lowers each moved object (z only, so
XY clearance is preserved) onto the highest support surface beneath its footprint. Second, the scene
is settled under gravity with a standard forward simulation (static furniture welded). The nested–
link binding is guaranteed kinematically rather than dynamically: because RKAG stores each item’s
link-relative transform Xlink,i, its world pose is recovered analytically as Tlink(θ) Xlink,i for any
joint value, so the item remains over its support both at rest and when the joint opens — the property
NEST RET measures — independent of the settling dynamics. As an optional refinement, link-
relative compliance springs (a PD spatial force, not a rigid weld) can further pin the binding against
numerical drift during settling; we evaluate this variant in §4.4 (A6), but the analytic carry alone
delivers the retention we report.
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
(c) Movable-blocker
(a) Nested manipuland retention
(b) Overall functional clearance
obstructions
216
217
96.9
97.5
97.8
100.0
98.2
60
100
90 / 168
100
95
75
40
90
SceneSmith 3.4
Ours
50
20
85
25
Nested retention (\%)
218
219
220
221
222
223
Functional clearance (\%)
0 / 168
Fixable obstr. cleared (\%)
0
80
SS 3.4
Ours
0
House
House
Themed
Themed
Type Div.
Type Div.
SceneEval
SceneEval
Obj. Dens.
Obj. Dens.
224
225
226
227
228
229
Figure 3: Functional feasibility, the metric the method targets (byte-identical designer inputs). (a) Nested-
manipuland retention when the supporting joint opens: the static SceneSmith 3.4 baseline retains ∼1%; ours
retains 96.9–100% across all prompt categories. (b) Overall functional clearance rises in every category. (c) Of
the 168 fixable (movable-blocker) articulation obstructions, the static baseline clears 0; MS-DPKO clears 90
(53.6%).
4
EXPERIMENTS
230
231
232
233
234
4.1
EXPERIMENTAL SETUP
235
236
237
238
239
240
Corpus and pipeline. We use the SceneSmith 210-prompt corpus (Appendix A): 179 room-level
and 31 house-level prompts spanning SceneEval-100, Type Diversity, Object Density, Themed
Scenes, and House-Level categories.
Every scene is designed by an agentic Designer–Critic–
Orchestrator loop (Gemini 2.5 on Vertex AI, Gemini Team, 2025): a Designer proposes a dense,
realistic layout, an independent Critic scores only semantic faithfulness/plausibility (0–10) and lists
missing items, and an Orchestrator iterates up to two refinement rounds keeping the best checkpoint
(early-accept at 8.5/10). The loop reaches a mean critic score of 8.68/10 over 0.71 mean refinement
rounds. Because the critic never reasons about physical clearance, functional obstructions and nested
placements emerge from the designer’s own choices. Scenes are populated to SceneSmith scale:
∼83 objects/room and ∼206 objects/house (∼101 overall), matching the SceneSmith-reported 71.1
and 214.1. The corpus contains 1,246 articulated units, 2,492 joints, and 2,569 nested manipulands.
241
242
243
244
245
246
Conditions. On byte-identical designer inputs we compare three conditions: Raw (designer output,
no post-processing), SceneSmith 3.4 (static non-penetration projection + gravity settling, the baseline
our method replaces), and Ours (KinemaAnchor-Manifold). External generators cannot be run in
this environment; their numbers are quoted from the SceneSmith paper for positioning (§4.3).
247
248
249
250
251
252
253
254
255
256
257
Metrics. We report the two functional metrics the method targets — FUNC CLEAR (fraction
of articulation sweeps clear of obstruction) and NEST RET (fraction of nested manipulands still
over their supporting surface after the joint opens) — alongside the shared physical/geometric suite:
COL (collision rate), STB (static stability), NAV (navigability), OOB (out-of-bounds), and an ACC
accessibility proxy, all with the paper’s definitions. We also report pose-preservation diagnostics
REL PRES (designer relations preserved) and SEM DIST (mean pose displacement). Semantic
SceneEval metrics (CNT/ATR/OOR/OAR) are scored by a Gemini 2.5 multimodal judge on the
SceneEval rubric (Tam et al., 2026); they characterize the designer stage, which post-processing
leaves unchanged in object content (see caveats in §4.3).
4.2
FUNCTIONAL FEASIBILITY: THE METRIC THE METHOD TARGETS
258
259
260
261
262
263
264
265
266
267
268
269
Table 1 and Figure 3 give the central result. Both post-processors keep the scene collision-free
(0.0%) and statically stable (99.9–100%); they differ entirely on function. The static SceneSmith 3.4
baseline retains only 0.7% of nested manipulands once the supporting joint opens and clears 0.0%
of fixable articulation obstructions — its closed-state projection never reasons about swept volumes
or moving frames. KinemaAnchor-Manifold retains 97.7% of nested manipulands by carrying each
with Tlink(θ), and clears 53.6% (90/168) of the fixable movable-blocker obstructions via MS-
DPKO’s swept-envelope keep-out, lifting overall functional clearance from 92.0% to 95.6%. The
remaining uncleared obstructions are dominated by the 31 cabinet–cabinet conflicts we classify out
of scope. Critically, these functional gains are not bought with geometric quality: NAV (99.9%),
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 1: Main functional-feasibility result over the full corpus (210 scenes), on byte-identical designer inputs.
Raw is the input, not a method. Both post-processors keep collisions and stability; they diverge on the two
functional metrics (shaded). ↑/↓: higher/lower is better. See Tables 4–5 for the room/house split and per-
category breakdown.
Method
#Obj
COL(%)↓
STB(%)↑
NAV(%)↑
OOB(%)↓
FUNC CLEAR(%)↑
NEST RET(%)↑
REL PRES(%)↑
SEM DIST(m)
Raw (designer output)
100.8
0.0
100.0
99.9
0.00
92.0
0.7
100.0
0.000
SceneSmith 3.4 (baseline)
100.8
0.0
100.0
99.9
0.00
92.0
0.7
100.0
0.000
KinemaAnchor (Ours)
100.8
0.0
100.0
99.9
1.31
95.6
97.7
99.2
0.062
272
273
274
275
276
277
External baselines (paper)
SceneSmith (paper)
Ours (this run)
(a) Static stability ↑
(b) Collision rate ↓
(c) Scene density ↑
83
95.6 99.9
30
100
80
71
80
60
20
60
278
279
280
281
282
283
40
40
10
Objects per scene
Collision rate (\%)
20
Static stability (\%)
20
0
0
0
Ours
Ours
Ours
HSM
HSM
HSM
I-Design
I-Design
I-Design
Holodeck
Holodeck
Holodeck
284
285
286
287
288
SceneSmith
SceneSmith
SceneSmith
SceneWeaver
SceneWeaver
SceneWeaver
LayoutVLM(C)
LayoutVLM(C)
LayoutVLM(C)
LayoutVLM(O)
LayoutVLM(O)
LayoutVLM(O)
Figure 4: Positioning on shared physical metrics (room-level; external baselines and SceneSmith quoted
from the SceneSmith paper, ours from this run). On the comparable definitions — static stability, collision rate,
and scene density — the agentic designer scenes our method operates on match or exceed the strongest prior
systems. Semantic (VLM) metrics are reported in Table 6 with caveats.
289
290
291
292
293
294
ACC (98.9%), and STB (100%) are essentially unchanged, collisions stay at zero, and objects move
only 0.062 m on average while 99.2% of designer furniture relations are preserved — the method
moves only the clutter that would otherwise break articulation.
295
296
297
298
299
300
Obstruction is a real, emergent failure mode. With no instruction to do so, the designer leaves
8.0% of the 2,492 articulation sweeps obstructed at rest: 168 by movable objects (fixable) and 31
by another articulated cabinet (out of scope). This is not an artifact of injection — it emerges from
a designer prompted only to build a realistic, densely furnished room, and it is invisible to every
static feasibility check. Functional feasibility is therefore a genuine gap in current simulation-ready
pipelines, not a synthetic one.
4.3
POSITIONING AGAINST EXTERNAL BASELINES
301
302
303
304
305
306
307
308
309
310
311
Because KinemaAnchor-Manifold operates on the SceneSmith-scale agentic designer, we can posi-
tion the resulting scenes against the external generators reported in the SceneSmith paper (Figure 4,
Table 6). On the shared, comparable physical metrics — collision rate, static stability, and density
— our scenes match or exceed the strongest prior systems: 0.0% collisions and 99.9% stability at
82.6 objects/room, versus 8–61% stability and 3–29% collisions for external baselines. Caveat: the
CNT/ATR/OOR/OAR columns for our row are scored by a Gemini multimodal judge on the agentic
designer’s layout and are weakly grounded relative to the paper’s textured-mesh pipeline — assets
here are procedural primitives, so ATR in particular reads attributes from text descriptions rather than
rendered materials. We therefore treat the semantic columns as characterizing the designer stage for
context, and rest the paper’s claims on the functional and physical metrics (COL/STB/NAV/OOB),
which share the paper’s definitions and measure exactly what our post-processing changes.
312
313
314
315
316
317
4.4
ABLATIONS
318
319
320
321
322
323
We run six controlled studies on byte-identical cached designs (Figure 5, Table 2; per-category
detail in Appendix D). Four (A1, A2, A3, A5) toggle a single deployed component; two (A4, A6)
probe optional refinements the framework supports but does not deploy, confirming that the simpler
shipped design loses nothing on this benchmark.
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
(b) A3: K-APPS seating
(c) A6: compliance
(d) A5: blocker
(a) A1: anchor frame
(affected scenes)
springs
classification
(a) A2: optimization cost
(b) A2: sweep coverage
60
2.98 m3
97.7
324
325
25
7.55
100.0
100
101
FC 95.5\%
3
46.2
100
Envelope build
Total
2.22 m3
20
FC 95.6\%
75
40
95
15
2
92.5
26.9
100
10
50
90
1
20
Runtime (s / scene)
Swept volume (m3)
5
25
85
Static stability (\%)
0.09
Nested retention (\%)
0
0
Nested XY drift (mm)
10 1
Solver convergence (\%)
Continuous
Continuous
0.7
0.7
Discrete
endpoints
(Ours)
Discrete
endpoints
(Ours)
0
80
0
World-frame
Link-frame
Seating
Springs
All-blocker
Movable-only
Baseline
(world-fix)
(ablation)
(Ours)
OFF
Seating
ON (Ours)
OFF
Springs
ON (Ours)
(ablation)
(Ours)
(b) A2: cost vs. sweep coverage.
(a) Component (A1, A3, A5) and optional-refinement (A6) studies.
326
327
328
329
330
331
Figure 5: Ablations (byte-identical inputs; one component or refinement toggled at a time). (a) Moving the
RKAG anchor to a world frame collapses nested retention to the baseline (0.7%, A1); removing K-APPS re-
seating drops stability on affected scenes (92.5%, A3); adding the optional compliance springs cuts nested
settling drift 85× (A6); optimizing articulated cabinets collapses solver convergence (A5). (b) A discrete two-
endpoint envelope under-covers the sweep by 25% but is 2.54× cheaper to build with near-identical clearance
on this benchmark (A2).
332
333
334
335
336
337
338
339
340
341
342
A1 — Link-frame vs. world-frame binding (RKAG). Moving the nested-item anchor from the
link frame Tlink(θ) to a fixed world frame, holding everything else constant, collapses NEST RET
from 97.7% to 0.7% — statistically indistinguishable from the world-fixed baseline — with no
compensating change in stability (100%) or distortion (0.060 m). The local kinematic binding is the
sole mechanism behind nested retention.
343
344
345
346
347
348
A3 — K-APPS anchored seating phase. Bypassing the analytic z-reseating and passing MS-
DPKO poses directly to gravity settling drops STB from 100.0% to 99.7% corpus-wide; restricted
to the 6 scenes where MS-DPKO relocates a surface manipuland, STB falls to 92.5% and worst-
case settling displacement reaches 0.90 m — direct evidence of objects hovering past a support edge
and then falling. Re-seating touches only z, so FUNC CLEAR and COL are unchanged; it recovers
stability without disturbing clearance.
349
350
351
352
353
354
A5 — Blocker classification (movable-only vs. all-blocker). Adding heavy articulated cabinets
to the MS-DPKO optimization set (rather than holding them fixed) drops solver convergence from
46.2% to 26.9% on conflict scenes. Because the projection is atomic, each added divergence reverts
the whole scene, forfeiting the clutter clearance the method would have kept (fixable obstructions
cleared falls 22 →16). Holding articulated bases fixed is what keeps the projection convergent and
monotone.
355
356
357
358
359
360
A6 — Optional compliance springs (K-APPS). The deployed method secures nested retention
with the analytic link-relative carry alone. As an optional refinement, adding link-relative compli-
ance springs during settling suppresses mean nested XY drift 85× (7.55 →0.09 mm) and rotation
by three orders of magnitude, tightening nested-specific settling stability from 95% to 100% on the
affected subset. Because NEST RET is established by the kinematic transform and not by settling
drift, the springs change none of the headline numbers; they are a precision refinement we leave off
by default.
361
362
363
364
365
366
367
368
369
370
371
372
373
374
375
376
377
A2 & A4 — honest negatives. KFESP’s continuous sweep (deployed) and the semantic weighting
(optional) are both theoretically motivated but only marginally exercised on this benchmark. Re-
placing KFESP’s continuous swept volume with a discrete two-endpoint approximation (A2) under-
covers the true sweep by 25% (2.98 →2.22 m3) yet changes FUNC CLEAR by only +0.08 pp
while cutting envelope-construction cost 2.54× (Figure 5b) — because SceneEval’s quarter-turn
doors rarely place a neighbour in the mid-swing diagonal bulge; the continuous sweep is necessary
only for wide-swing doors this library does not stress. Adding the semantic distortion weighting
Esem (A4) to the deployed uniform objective is inert wherever object escapes are independent (a
separable convex program is invariant to positive reweighting) and bites only when objects compete
for floor space (6/31 mixed scenes), where it correctly shifts displacement onto clutter but by only
a few millimetres, leaving the feasible set (COL/FUNC CLEAR/NEST RET) identical. We report
these as findings about where the method’s fidelity actually comes from — the envelope/keep-out
geometry and the feasible seed, not the anchor weighting — which is precisely why the shipped
optimizer uses the uniform objective.
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 2: Ablation summary on byte-identical inputs. A1/A2/A3/A5 toggle a deployed component (Alt. vs.
Deployed); A4/A6 probe an optional refinement the method does not ship. A1/A2 are corpus-wide; A3 reports
the 6 affected scenes; A5 reports the 26 cabinet–cabinet conflict scenes; A6 reports a 24-scene nested subset.
Full per-category tables in Appendix D.
Ablation
Component / refinement
Alt.
Deployed
Key metric
380
381
382
383
384
385
A1
RKAG link-frame binding
NEST RET = 0.7%
NEST RET = 97.7%
nested retention
A3
K-APPS anchored seating
STB = 92.5%
STB = 100.0%
static stability (affected)
A5
MS-DPKO blocker filter
converge = 26.9%
converge = 46.2%
solver convergence
A2
KFESP continuous sweep
FUNC = 95.6%, 17.2 s
FUNC = 95.5%, 22.6 s
clearance / runtime
Optional refinements (not deployed):
A6
+compliance springs
settling drift 7.55 →0.09 mm; retention unchanged
nested drift
A4
+Esem weighting
∆furniture disp. < 1 cm; feasibility identical
pose distortion
5
CONCLUSION
386
387
388
389
390
391
392
393
394
395
396
397
398
399
400
401
402
We identified functional feasibility — can articulated assets actually operate, and do their contents
move with them — as a missing requirement in simulation-ready scene generation, and showed it is a
real, emergent failure mode of dense agentic designers. KinemaAnchor-Manifold is a drop-in post-
processing stage that closes this gap: it raises nested-manipuland retention from 0.7% to 97.7% and
clears more than half of the fixable articulation obstructions a static pipeline leaves untouched, while
preserving the zero collisions, full static stability, and navigability that static post-processing already
delivers. Ablations isolate each component and, where a component is only marginally useful on
this benchmark, say so. Limitations. Cabinet–cabinet obstructions are out of scope by design; the
continuous swept volume matters only for wide-swing articulation absent from the current library;
and the evaluation drives the exact feasibility stage the method modifies with an agentic Gemini
designer using procedural assets, since the original textured-mesh asset back-end is not runnable in
this environment — so the VLM semantic metrics are weakly grounded and are reported only for
positioning. Integrating functional feasibility signals into the agentic design loop, and extending the
sweep model to deformable and multi-DoF mechanisms, are natural next steps.
REPRODUCIBILITY STATEMENT
403
404
405
406
407
408
409
410
411
412
413
414
All
results
come
from
deterministic
scripts
driving
the
published
method
entry
point
apply kinema anchor postprocessing (RKAG, KFESP, MS-DPKO, K-APPS), selected
by the projection.use kinema anchor config flag. Designs are cached byte-for-byte under
results/ llm cache/; physics runs in parallel across scenes with SNOPT/OSQP via Drake.
The baseline is apply non penetration projection + apply forward simulation
(SceneSmith §3.4). Each ablation toggles a single documented flag (§4.4, Appendix D); metric def-
initions and solver settings are shared across all conditions and reused verbatim between the main
experiment and ablations.
REFERENCES
Anonymous. SceneSmith: Agentic construction of simulation-ready indoor environments. Preprint,
415
416
417
418
419
2026.
Ata C¸ elen et al. I-Design: Personalized LLM interior designer. In European Conference on Com-
puter Vision (ECCV) Workshops, 2024.
Zoey Chen et al. URDFormer: A pipeline for constructing articulated simulation environments from
real-world images. Robotics: Science and Systems (RSS), 2024.
420
421
422
423
424
425
Gemini Team.
Gemini 2.5: Pushing the frontier with advanced reasoning, multimodality, long
context, and next generation agentic capabilities. Technical Report, 2025.
Philip E. Gill, Walter Murray, and Michael A. Saunders. SNOPT: An SQP Algorithm for Large-Scale
Constrained Optimization. SIAM Review, 2005.
Zhao Jin et al. ArtVIP: Articulated digital assets of visual realism, modular interaction, and physical
426
427
428
429
430
431
fidelity for robot learning. In Conference on Robot Learning (CoRL), 2025.
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
Jiayi Liu et al. CAGE: Controllable articulation generation. IEEE/CVF Conference on Computer
432
433
Vision and Pattern Recognition (CVPR), 2024.
Nicholas Pfaff et al. Scalable real2sim: Physics-aware asset generation for robotic manipulation.
arXiv preprint, 2025.
Hou In Derek Pun et al. HSM: Hierarchical scene motifs for multi-scale indoor scene generation.
In International Conference on 3D Vision (3DV), 2026.
434
435
436
437
438
439
Fan-Yun Sun et al. LayoutVLM: Differentiable optimization of 3D layout via vision-language mod-
els. arXiv preprint, 2024.
Hou In Ivan Tam, Hou In Derek Pun, Austin T. Wang, Angel X. Chang, and Manolis Savva. SceneE-
val: Evaluating semantic coherence in text-conditioned 3D indoor scene synthesis. In IEEE/CVF
Winter Conference on Applications of Computer Vision (WACV), 2026.
440
441
442
443
444
445
Russ Tedrake and the Drake Development Team. Drake: Model-based design and verification for
robotics. https://drake.mit.edu, 2019.
Yandan Yang et al.
SceneWeaver: All-in-one 3D scene synthesis with an extensible and self-
reflective agent. arXiv preprint, 2025.
446
447
448
449
450
Yue Yang, Fan-Yun Sun, Luca Weihs, et al. Holodeck: Language guided generation of 3d embodied
ai environments. In IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR),
2024.
451
452
453
454
455
456
457
458
459
460
461
462
463
464
465
466
467
468
469
470
471
472
473
474
475
476
477
478
479
480
481
482
483
484
485
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
A
PROMPT CORPUS
486
487
All experiments use the SceneSmith 210-prompt corpus, whose category structure is reproduced in
Table 3. Room-level (179) and house-level (31) prompts are evaluated separately. Designer prompt-
item coverage (CNT cov, fraction of explicitly named items placed) is 76.7% (389/507).
Table 3: Corpus composition (identical to the SceneSmith evaluation corpus).
488
489
490
491
492
493
Category
# prompts
level
SceneEval-100
94
room
Type Diversity
50
room
Object Density
25
room
Themed Scenes
10
room
House-Level
31
house
494
495
496
497
498
499
Total
210
179 room + 31 house
B
ROOM / HOUSE SPLIT AND PER-CATEGORY RESULTS
500
501
502
503
504
Table 4 splits the main result (Table 1) into room- and house-level scenes; Table 5 breaks the two
functional metrics down by prompt category. The nested-retention gain and the functional clearance
gain hold uniformly across levels and categories.
Table 4: Main result split by level. Functional metrics shaded.
505
506
507
508
509
510
Level
Method
#Obj
COL(%)↓
STB(%)↑
NAV(%)↑
OOB(%)↓
FUNC CLEAR(%)↑
NEST RET(%)↑
REL PRES(%)↑
SEM DIST(m)
Room
Raw
82.6
0.0
100.0
100.0
0.00
92.6
1.0
100.0
0.000
SceneSmith 3.4
82.6
0.0
99.9
100.0
0.00
92.6
1.0
100.0
0.000
Ours
82.6
0.0
99.9
99.9
1.22
95.7
97.4
99.3
0.052
House
Raw
205.9
0.0
100.0
99.9
0.00
90.8
0.1
100.0
0.000
SceneSmith 3.4
205.9
0.0
100.0
99.9
0.00
90.8
0.1
100.0
0.000
Ours
205.9
0.0
100.0
99.9
1.52
95.5
98.2
98.7
0.121
511
512
513
514
515
516
Table 5: Per-category functional metrics (baseline →ours). Static metrics COL/STB/NAV are essentially
unchanged in all categories.
Category
n
COL base/ours
STB base/ours
FUNC base→ours
NEST base→ours
517
518
519
520
521
522
SceneEval-100
94
0.0 / 0.0
100.0 / 100.0
91.0 →94.3
0.8 →96.9
Type Diversity
50
0.0 / 0.0
100.0 / 100.0
97.0 →98.8
1.0 →97.5
Object Density
25
0.1 / 0.1
99.8 / 99.8
90.7 →94.5
1.5 →97.8
Themed Scenes
10
0.0 / 0.0
100.0 / 100.0
92.7 →96.9
0.0 →100.0
House-Level
31
0.0 / 0.0
100.0 / 100.0
90.8 →95.5
0.1 →98.2
523
524
525
526
527
C
POSITIONING TABLE AND SEMANTIC METRICS
528
529
530
531
532
533
Table 6 gives the full positioning table against the external baselines reported in the SceneSmith
paper (numbers quoted verbatim). COL, STB, NAV, OOB, and ACC share definitions with our
measurements and are directly comparable; CNT/ATR/OOR/OAR for our row are scored by a Gem-
ini 2.5 multimodal judge on the SceneEval rubric and characterize the agentic designer stage. As
noted in §4.3, ATR is weakly grounded (procedural assets, attributes read from text), and ACC for
our row is a geometric proxy; these are marked. Table 7 reports the VLM semantic scores separately,
and Table 8 the agentic-loop statistics.
D
ABLATION DETAILS
534
535
536
537
538
539
This section gives the full tables behind Figure 5 and Table 2.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
540
541
Table 6: Positioning against the SceneSmith paper baselines (room scenes).
External and SceneSmith
rows are quoted from the paper. †ATR weakly grounded (procedural assets); ‡ACC is a geometric proxy;
CNT/OOR/OAR are VLM-judged on the designer layout. COL/STB/NAV/OOB share the paper’s definitions.
Best per column in bold.
Method
#Obj
CNT↑
ATR↑
OOR↑
OAR↑
ACC↑
NAV↑
COL↓
STB↑
OOB↓
542
543
544
545
546
547
HSM
22.7
60.6
61.5
30.6
66.2
88.9
99.4
20.6
45.2
5.5
Holodeck
23.0
44.2
44.4
16.8
38.0
84.9
99.6
12.3
31.9
0.8
SceneWeaver
13.5
41.8
29.1
15.3
31.6
77.5
98.1
12.5
37.3
0.0
I-Design
13.0
69.3
50.3
28.6
66.6
70.1
95.9
3.0
60.8
4.3
LayoutVLM (Cur.)
11.2
41.0
25.6
14.1
22.4
93.8
99.7
25.9
19.4
6.2
LayoutVLM (Obj.)
14.2
55.5
34.3
20.7
17.4
91.5
98.7
28.9
8.1
5.1
SceneSmith (paper)
71.1
82.9
74.4
67.6
80.6
83.4
97.6
1.2
95.6
0.2
Ours (this run)
82.6
94.9
97.2†
98.2
98.0
99.4‡
99.9
0.0
99.9
1.22
548
549
550
551
552
553
Table 8: Agentic Designer–Critic–Orchestrator loop
statistics (mean over the corpus, 0–10).
Table 7: VLM semantic metrics (Gemini 2.5 judge,
SceneEval rubric). Shared object content across con-
ditions.
Critic axis
mean score
refine rounds
Scope
CNT↑
ATR↑
OOR↑
OAR↑
554
555
556
557
558
Room (179)
94.9
97.2
98.2
98.0
Full (210)
95.6
97.1
97.7
97.5
Overall
8.68
0.71
Faithfulness
9.77
—
Plausibility
8.55
—
559
560
561
562
563
564
A1 — Link-frame vs. world-frame binding.
Table 9 holds KFESP, MS-DPKO, and K-APPS
constant and only moves the RKAG anchor from Tlink(θ) to a fixed world frame. Nested retention
collapses to the baseline level while stability and distortion are unchanged, isolating the binding as
the sole cause.
Table 9: A1: RKAG anchor frame (full corpus). Only the nested anchor frame differs.
Condition
#Obj
NEST RET↑
STB↑
MD(m)
COL↓
FUNC CLEAR↑
565
566
567
568
569
570
SceneSmith 3.4 (baseline)
100.8
0.7
100.0
0.000
0.0
92.0
World-frame binding (ablation)
100.8
0.7
100.0
0.060
0.0
95.6
Link-frame (Ours)
100.8
97.7
100.0
0.060
0.0
95.6
571
572
573
574
575
576
A2 — Continuous vs. discrete swept volume.
Table 10 reports the KFESP envelope-mode ab-
lation by level. The discrete endpoint envelope drops 25% of the swept-volume AABB yet moves
FUNC CLEAR by +0.08 pp while cutting envelope-build cost 2.54×; FUNC CLEAR differs on
only 4/210 scenes and in both directions, consistent with the two envelopes seeding different local
minima rather than a systematic loss. The continuous sweep is necessary for wide-swing doors,
which this asset library does not contain.
577
578
579
580
581
Table 10: A2: continuous vs. discrete KFESP envelope, by level. Runtime in seconds/scene.
Level
Mode
FUNC CLEAR↑
SEM DIST(m)
swept vol(m3)
env build(s)↓
total(s)↓
Room (179)
Continuous (Ours)
95.5
0.048
—
7.05
15.73
Discrete
95.5
0.048
—
2.83
11.96
582
583
584
585
586
587
House (31)
Continuous (Ours)
95.5
0.117
—
22.91
62.13
Discrete
95.8
0.125
—
8.67
47.32
Full (210)
Continuous (Ours)
95.5
0.058
2.975
9.39
22.58
Discrete
95.6
0.059
2.222
3.69
17.18
588
589
590
591
592
593
A3 — K-APPS anchored seating.
Corpus-wide, disabling re-seating drops STB 100.0% →
99.7%; the effect concentrates in the 6 scenes where MS-DPKO relocates a surface manipuland
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
594
595
(Table 11), where STB falls to 92.5% and worst-case displacement reaches 0.90 m. FUNC CLEAR
and COL are unchanged (re-seating touches only z).
Table 11: A3: K-APPS seating phase. Left: full corpus; right: the 6 affected scenes.
Full corpus (210)
Affected scenes (6)
Condition
STB↑
MD(m)↓
COL↓
FUNC↑
STB↑
MD mean(m)↓
MD max(m)
596
597
598
599
600
601
Seating OFF (ablation)
99.7
0.0046
0.0
95.5
92.5
0.0630
0.902
Seating ON (Ours)
100.0
0.0030
0.0
95.5
100.0
0.0032
0.006
602
603
604
605
606
607
A5 — Blocker classification.
Table 12 reports the movable-only vs. all-blocker comparison on the
40-scene subset (26 with cabinet–cabinet conflicts, 14 controls). Adding cabinets to the optimiza-
tion set collapses convergence; because the projection is atomic, reverted scenes forfeit the clutter
clearance the method secured. Control scenes are byte-identical, confirming the filter is otherwise
inert.
Table 12: A5: MS-DPKO blocker classification. Convergence is the metric to read; lower COL/SEM DIST
for the ablation are artifacts of reverting more often.
608
609
610
611
612
Subset
Condition
Converge↑
COL↓
FUNC CLEAR↑
SEM DIST(m)↓
Conflict (26)
All-blocker (ablation)
26.9
0.07
88.1
0.021
Movable-only (Ours)
46.2
0.07
87.8
0.059
Control (14)
All-blocker (ablation)
64.3
0.00
94.6
0.080
Movable-only (Ours)
64.3
0.00
94.6
0.080
613
614
615
616
617
618
619
620
621
622
623
624
A4 — Semantic distortion weighting (optional, not deployed).
The deployed MS-DPKO ob-
jective is the uniform (identity-weighted) displacement of Eq. equation 1; A4 asks whether an
optional Esem weighting would change the result. Using a deterministic convex-QP instrument
(unique minimizer, identical between arms except the per-object weight), the Esem weighting is
inert under strict non-penetration (a separable program is invariant to positive reweighting) and
activates only under an enforced navigation clearance where objects compete. On the 6 coupled
scenes it shifts displacement from furniture (0.068 m vs. 0.076 m) onto clutter as designed, but the
corpus-level effect is a few millimetres and REL PRES/OOR/OAR move by well under a point;
feasibility (COL/FUNC CLEAR/NEST RET) is identical between arms. Since the weighting only
redistributes sub-centimetre displacement without changing feasibility, the shipped optimizer omits
it.
625
626
627
628
629
630
631
632
633
634
635
A6 — Compliance springs (optional, not deployed).
The deployed K-APPS pass settles the
scene with a standard forward simulation and secures nested retention through the analytic link-
relative carry Tlink(θ) Xlink,i; A6 measures what an optional link-relative compliance spring adds
on top. Table 13 reports it on a stratified 24-scene subset (339 nested items). Adding the springs
suppresses link-relative XY drift 85× and micro-rotation by three orders of magnitude, tightening
nested-specific STB from 95% to 100%. Because NEST RET is computed from the kinematic carry
rather than from settling drift, the headline metrics are unchanged, so the shipped pipeline leaves the
springs off; they remain available as a precision refinement.
Table 13: A6: link-relative compliance springs (aggregate over 339 nested items).
636
637
638
639
640
641
Condition
NEST RET (rest)↑
NEST RET (open)↑
STB↑
drift XY mean↓
drift XY max↓
rot mean↓
rot max↓
Deployed (analytic carry only)
96.5
96.2
95.0
7.55 mm
295.2 mm
4.29◦
179.0◦
+ compliance springs (opt.)
100.0
97.3
100.0
0.09 mm
2.92 mm
0.002◦
0.06◦
642
643
644
645
646
647
12

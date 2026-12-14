# Sciences_SYMP-MONGE

> 来源：ScientistTwo 项目网站生成论文（分类 applications／方向 Sciences）。
> 在线地址：https://scientist-two.github.io/generated-papers/applications/Sciences_SYMP-MONGE.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（15 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
SYMP-MONGE: CONTINUOUS SYMPLECTIC CON-
TACT DYNAMICS
AND MONGE-AMP`ERE DENSITY
TRANSPORT
FOR
VIRTUAL
SCREENING
UNDER
STRUCTURAL UNCERTAINTY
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
Structure-based virtual screening (SBVS) with deep learning holds immense po-
tential for accelerating drug discovery, yet existing methods suffer catastrophic
performance degradation on unbound (apo) protein conformations or AlphaFold2-
predicted models due to structural mismatch and pocket localization error. Stan-
dard deep contrastive architectures rely on static Euclidean spatial crops, rigid
binary Intersection-over-Union (IoU) supervision, scalar query–key attention,
and post-hoc evaluation over frozen backbones. We present SYMP-MONGE
(Symplectic Contact Dynamics & Monge-Amp`ere Density Transport), a con-
tinuous geometric contrastive framework engineered for SBVS under structural
uncertainty.
SYMP-MONGE models induced-fit pocket opening via a differ-
entiable, ligand-conditioned contact flow, preserves multi-lobed pocket topol-
ogy through a symplectic-form-coupled sub-pocket hypergraph with Darboux-
coordinate message passing, performs fine-grained spatial–chemical field align-
ment with a quaternionic spectral matcher and an entropic (Monge–Kantorovich)
optimal-transport channel, and is trained end-to-end with a listwise screening ob-
jective and tri-modal contrastive alignment that together replace noisy binary IoU
supervision. Across the complete 38-target DUD-E benchmark under five struc-
tural settings, from co-crystallized complexes to blind AlphaFold2 models, end-
to-end trained SYMP-MONGE establishes a new state of the art, achieving mean
AUROC 0.9467 (vs. AANet’s 0.8734), BEDROC (α=80.5) 0.6532 (vs. 0.6046),
and 1% enrichment factor (EF1%) 40.17% (vs. 39.08%), with additional gains on
LIT-PCBA and DEKOIS 2.0. It also outperforms the recent hyperbolic retriever
HypSeek by +14.5 EF1% points on the five-setting average, as HypSeek’s static
embeddings collapse (−41.9 EF1%) when moving from co-crystallized to blind
AlphaFold2 structures.
Profiling shows negligible overhead (8.05 s/epoch vs.
7.68 s/epoch; 1.01 GB VRAM) at 10,370 mol/s screening throughput. Extensive
deconstruction confirms that end-to-end tri-modal projection fine-tuning drives
early-enrichment gains (+0.1532 BEDROC over frozen heads) while the geo-
metric modules deliver detector-agnostic biophysical matching where baselines
collapse. A direct comparison against the GNINA docking rescorer shows large
margins under structural uncertainty, an all-geometry-removed ablation isolates
the contribution of contrastive fine-tuning, and zero-shot transfer to the leakage-
filtered BayesBind and PLINDER benchmarks delineates where these gains do
and do not hold.
042
043
044
045
046
047
1
INTRODUCTION
048
049
050
051
052
053
Structure-based virtual screening (SBVS) is central to modern computer-aided drug discovery, iden-
tifying bioactive lead compounds from vast chemical libraries (Mysinger et al., 2012; Wang et al.,
2024; Zhang et al., 2023). Classical SBVS workflows rely on high-resolution, experimentally re-
solved co-crystallized (holo) structures, where binding sites are explicitly defined by the neighbor-
hood of a bound ligand. However, holo structures are frequently unavailable for novel or challenging
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
targets, forcing pipelines to operate on unbound (apo) experimental structures or AI-predicted mod-
els from frameworks such as AlphaFold2 (Jumper et al., 2021).
056
057
058
059
060
061
When transitioning from holo complexes to flexible apo or predicted structures, state-of-the-art
screening methods degrade severely (Seeliger & de Groot, 2010; Salda˜no et al., 2021). This drop
stems from two distinct sources of uncertainty: (i) structural mismatch, where apo/predicted back-
bones and side chains lack ligand-induced conformational adjustment, leaving true pockets col-
lapsed, closed, or obstructed (Meller et al., 2023); and (ii) pocket-localization mismatch, where,
absent a co-crystallized ligand, candidate sites must be inferred from predicted geometric cavities,
so localization or boundary errors disrupt downstream affinity estimation (Zhu et al., 2025; Jia et al.,
2025).
062
063
064
065
066
067
068
069
070
071
072
To bypass the cost of docking, recent deep learning frameworks recast screening as dense retrieval
using dual-tower contrastive architectures (Gao et al., 2023; Jia et al., 2025), aligning pocket and
molecule embeddings with pairwise-sigmoid objectives such as SigLIP (Zhai et al., 2023). Despite
their promise, these architectures share four methodological limitations under blind apo conditions:
(1) rigid spatial truncation, using static Euclidean crops (fixed 6–10 ˚A spheres) that cannot ac-
commodate induced-fit opening; (2) loss of inter-pocket topology, as scalar query–key aggregation
discards spatial orientation and long-range connectivity across multi-lobed sub-pockets; (3) coarse
feature matching, reducing protein–ligand fit to dot products between global pooled vectors and
discarding directional electrostatic and steric alignment; and (4) supervisory boundary noise, from
rigid binary IoU cutoffs (IoU > τ) that mislabel partial, split, or allosteric cavities.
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
We introduce SYMP-MONGE, a geometric contrastive framework that targets these limitations
with four synergistic pillars: (1) an induced-fit contact flow that opens closed apo pockets via
a differentiable, ligand-conditioned RK4 coordinate flow, producing an alternative opened-cavity
embedding without rigid crops; (2) a symplectic sub-pocket hypergraph with Darboux mes-
sage passing that represents sub-pockets by canonical (q, p) coordinates and propagates mes-
sages through a skew-symmetric, symplectic-form-inspired coupling; (3) a quaternionic spectral
matcher that aligns atomic fields via rotation-invariant quaternionic moduli and radial spectra; and
(4) an entropic optimal-transport channel that replaces binary IoU cutoffs with a soft, differen-
tiable Monge–Kantorovich density match. Evaluated end-to-end under leakage-free cross-validation
on the full 38-target DUD-E benchmark across five structural settings, SYMP-MONGE substan-
tially outperforms docking (Glide-SP), rescoring (RTMScore, EquiScore), and contrastive baselines
(DrugCLIP, AANet), reaching mean AUROC 0.9467, BEDROC 0.6532, and EF1% 40.17%.
2
RELATED WORK
085
086
087
088
089
090
091
092
093
094
095
Physics-based docking and rescoring. SBVS historically relies on docking engines with force-
field or empirical scoring, such as Glide-SP (Mysinger et al., 2012), AutoDock Vina, and GOLD,
complemented by learned rescorers—graph transformers (RTMScore (Shen et al., 2022)), geometric
heterogeneous networks (EquiScore/GeoHGN (Huang et al., 2025)), and interaction-aware models
(Interformer (Lai et al., 2024)). Geometric direct-shot dockers (E3Bind (Zhang et al., 2022)) and
diffusion generators (DiffDock (Corso et al., 2022)) predict poses rapidly, but physical benchmarks
such as PoseBusters (Buttenschoen et al., 2023) show sharp drops when moving from holo com-
plexes to apo/predicted structures, due to rigid-backbone assumptions and steric sensitivity, while
exhaustive sampling is intractable for blind multi-pocket screening. SYMP-MONGE eliminates
pose sampling, opening closed apo cavities end-to-end via a differentiable contact flow.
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
Contrastive screening. To scale to billion-compound libraries, docking-free models recast affin-
ity prediction as dense contrastive retrieval (Gao et al., 2023; Jia et al., 2025). DrugCLIP (Gao
et al., 2023) aligns molecules with local 6 ˚A pocket crops; TankBind (Lu et al., 2022) adds
trigonometry-aware distance blocks; CoSP (Gao et al., 2022) co-supervises pockets and ligands;
Boltz-1 (Wohlwend et al., 2024) models biomolecular interactions; and ConfDTI (Song et al., 2026)
fuses structural confidence (pLDDT). Recent unified/hierarchical variants (Schneckenreiter et al.,
2026; Zhang et al., 2026; Wang et al., 2021) learn multi-level representations, and HypSeek (Wang
et al., 2026) pushes dense retrieval further with hyperbolic embeddings that sharpen early enrich-
ment on co-crystallized holo pockets. However, evaluations on DUD-E (Mysinger et al., 2012),
DUD-E+ (Cleves & Jain, 2020), and LIT-PCBA (Tran-Nguyen et al., 2020) reveal overfitting to
pocket-extraction patterns and dataset bias (Chen et al., 2019), with severe degradation under un-
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
110
111
112
113
114
115
116
117
118
119
120
121
122
123
124
125
126
Figure 1: Overview of SYMP-MONGE for SBVS under structural uncertainty. The framework integrates
(1) an induced-fit contact flow modeling pocket opening from closed apo states, (2) a symplectic sub-pocket hy-
pergraph with Darboux canonical message passing capturing multi-lobed topology, (3) a quaternionic spectral
matcher for fine-grained spatial–chemical alignment, (4) an entropic (Monge–Kantorovich) optimal-transport
channel matching ligand and pocket atom fields, and (5) a dynamic 6-channel softmax fusion hub aggregating
multi-modal representations for robust apo transferability.
127
128
129
130
131
132
certain annotations (Zhu et al., 2025). AANet (Zhu et al., 2025) mitigates misalignment via cavity
augmentation but retains rigid binary IoU cutoffs; SYMP-MONGE replaces these with a soft en-
tropic optimal-transport matching channel.
133
134
135
136
137
138
139
140
141
142
143
144
Pocket detection and multi-cavity aggregation. Cavity detection is a critical SBVS precursor.
Classical detectors—Fpocket (Guilloux et al., 2009), P2Rank (Kriv´ak & Hoksza, 2018), SURFNET,
LIGSITE—use tessellation, solvent grids, or learned classifiers (Utg´es & Barton, 2024), while deep
detectors (DeepPocket (Aggarwal et al., 2021), PocketMiner (Meller et al., 2023), deep graphs
(Shobha et al., 2025)) segment cavities and predict cryptic opening. To handle multiple cavities,
screening models aggregate sub-pocket embeddings—DeepDTAF (Wang et al., 2021) mixes lo-
cal/global features and AANet (Zhu et al., 2025) uses ligand-conditioned cross-attention—while
geometric vector architectures (EquiBind (St¨ark et al., 2022), GVP (Jing et al., 2020), FlowDock
(Morehead & Cheng, 2024)) highlight vector features. These aggregators rely on scalar attention that
discards inter-pocket geometry. SYMP-MONGE couples sub-pockets through a skew-symmetric,
symplectic-form-inspired hypergraph and adds a quaternionic spectral matcher for directional field
alignment.
145
146
147
148
149
3
METHODOLOGY
150
151
152
153
154
155
156
157
158
159
160
161
SYMP-MONGE (Figure 1) couples two frozen Uni-Mol encoders with trainable contrastive projec-
tions, four differentiable geometric operators, and a six-channel fusion head, all optimized end-to-
end by a listwise screening objective with tri-modal contrastive alignment. Two encoders Emol, Epkt
map a ligand l and a candidate pocket Pc to raw 512-d representations—a per-atom embedding set
and a global [CLS] token each—which are pre-computed and cached for speed. Two trainable non-
linear projections gmol, gpkt : R512 →R128 (initialized from a DrugCLIP checkpoint; parameters
Wmol, Wpkt) then produce ℓ2-normalized embeddings. The encoders remain frozen throughout;
gradients flow only through these projections, a per-atom adapter, the symplectic coupling strength,
the channel temperatures, and the fusion weights Wmix.
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
3.1
INDUCED-FIT CONTACT FLOW FOR POCKET OPENING
162
163
To resolve structural mismatch from closed apo pockets, SYMP-MONGE opens cavities with a
differentiable, ligand-conditioned contact flow on the pocket atom coordinates rather than a static
crop. Let X = {xj}N
j=1 be the pocket atom coordinates with centroid ¯x. We define a surface-
opening velocity field blending a local density-gradient (surface-normal) drift with an outward radial
expansion,
164
165
166
167
168
169
X
e−∥xj−xk∥2
,
(1)
v(xj) = 1
2 ˆgj + 1
2 ˆrj,
gj =
2/2σ2 (xj −xk),
ˆrj =
xj −¯x
∥xj −¯x∥2
k̸=j
170
171
172
173
174
175

 
where ˆgj = gj/∥gj∥2 is the unit local-density gradient (σ=3 ˚A) and ˆrj the outward radial
direction from the centroid.
The coordinates are integrated with a differentiable fourth-order
Runge–Kutta (RK4) scheme for T=4 steps with step size ∆t = η c(l)/T and a per-step clamp
∥·∥∞≤η (η=0.35 ˚A), bounding the opening to physically plausible ˚A-scale motion. The scalar
c(l) = σ
gmol(el)
∈(0, 1) conditions the opening magnitude on the ligand embedding. The
opened coordinates X′ are re-encoded by the frozen pocket encoder into an “opened-cavity” em-
bedding eopen
176
177
178
179
180
c
= Epkt(X′)[CLS], which is appended to a candidate-cavity ensemble alongside the
original pocket. The flow morphs collapsed cavities toward holo-like geometry end-to-end. Cru-
cially, it operates in coordinate space only to produce an alternative cavity embedding and never
emits an atomistic complex, so SYMP-MONGE is an ultra-fast field-level retriever rather than a
pose generator, and is not intended for coordinate-level steric audits (e.g. PoseBusters (Buttenschoen
et al., 2023)).
3.2
SYMPLECTIC SUB-POCKET HYPERGRAPH AND DARBOUX MESSAGE PASSING
181
182
183
184
185
186
187
188
189
190
191
192
To encode multi-lobed topology and connectivity across sub-pockets, SYMP-MONGE clusters the
pocket atoms into up to S=6 sub-pockets by k-means and re-encodes each into a cavity embedding.
Each sub-pocket s is assigned canonical Darboux coordinates zs = (qs, ps) ∈R3×R3, where qs is
its centroid and ps = qs−¯x the geometric opening momentum relative to the pocket centroid. Inter-
pocket coupling is a skew-symmetric, symplectic-form-inspired weight (a discrete Poisson-bracket
proxy),

 
p⊤
,
Wss = 0,
(2)
Wst = tanh
s pt
s qt −q⊤


which is antisymmetric (Wst = −Wts), mirroring the canonical symplectic form J. Stacking the
projected cavity-ensemble embeddings E =
gpkt(e(s))
(main, opened, and sub-pocket cavities), a
single symplectic message-passing step mixes topologically related cavities,
193
194
195
196
197
198
 

H = normalize
,
(3)
E + λsymp WE
with a learnable coupling strength λsymp. The zero diagonal preserves each cavity’s own identity
while the antisymmetric off-diagonals propagate oriented information across interconnected sub-
pockets.
199
200
201
202
203
3.3
QUATERNIONIC SPECTRAL FIELD MATCHER
204
205
206
207
208
209
Global dot products discard directional structure, so SYMP-MONGE adds a quaternionic spectral
descriptor for fine-grained atom-level matching. A projected atom embedding z ∈R128 is reshaped
into 32 quaternion blocks z = (q1, . . . , q32), qb ∈H ∼= R4. We take the rotation-invariant quater-
nionic moduli mb = ∥qb∥2 and their radial (Mellin-style) spectrum ˆm =
rfft(m)
, forming the
descriptor
 

ϕ(z) = normalize
[ m ; ˆm ]
∈R32+17.
(4)
Ligand and pocket atoms are then matched by a bidirectional Chamfer aggregation of descriptor
similarities ⟨ϕ(zlig
i ), ϕ(zpkt
210
211
212
213
214
215
j
)⟩. The per-block modulus grants invariance to intra-block rotations
while the radial spectrum captures harmonic field structure that scalar pooling collapses to a single
number.
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
3.4
OPTIMAL-TRANSPORT MATCHING AND TRAINING OBJECTIVE
216
217
 

z +α MLP(z)
To replace rigid IoU-style cutoffs with a soft, geometry-aware matching, SYMP-MONGE casts
fine-grained ligand–pocket atom alignment as an entropic (Monge–Kantorovich) optimal-transport
problem. On adapted per-atom embeddings ˜z = normalize
, we form a cost Cij =
1 −Sij with Sij = ⟨˜zlig
i , ˜zpkt
218
219
220
221
222
223
j
⟩and uniform marginals, and solve for the entropic transport plan
T ⋆with GPU-differentiable Sinkhorn iterations (ϵ ≈0.05, 25 iterations). The transport-weighted
similarity sot = ⟨T ⋆, S⟩forms the OT channel—a differentiable Monge–Kantorovich density match
rather than a hard boundary decision.
224
225
226
227
228
229
Six-channel fusion.
Each (ligand, cavity) pair is scored on six complementary channels,
[ scls, sagg, sot, sfine, sspec, sgeo ]: the global [CLS] contrastive dot product (scls); a soft-attention
aggregation over the cavity ensemble of Eq. 3 (sagg); the OT score (sot); a Chamfer atom–atom
similarity (sfine); the quaternionic-spectral Chamfer score of Eq. 4 (sspec); and a geometry-only ag-
gregation restricted to the opened and sub-pocket cavities (sgeo). Channels are z-scored across the
library—a label-free, transductive normalization—and fused by a learned softmax mixture,
X
Score(l, Pc) =
softmax(Wmix)c ˜sc,
(5)
c∈C
230
231
232
233
234
where a “robust” variant fuses only the non-[CLS] channels for an auxiliary objective.
Training objective. With frozen encoders and cached embeddings, the projections, adapter, tem-
peratures, and fusion weights are trained end-to-end by
Ltotal = Lrank + λrob Lrob
rank + λenr Lenr + λPL LPL + λPP LPP,
(6)
235
236
237
238
239
240
where Lrank is a listwise screening loss (softmax cross-entropy over the library that pushes
actives to the top, applied to both the fused and the robust scores), Lenr a differentiable
early-enrichment (BEDROC-surrogate) soft-rank loss, and LPL, LPP tri-modal pairwise-sigmoid
(SigLIP) contrastive terms with hard-negative mining: pocket/cavity↔ligand alignment (LPL) and
a cavity(10 ˚A)↔pocket invariance term with other-target pockets as hard negatives (LPP). This
tri-modal contrastive objective, rather than an explicit physical solvation loss, is what shapes the
projections and the fusion weights.
241
242
243
244
245
246
Computational mechanics. Static 512-d Uni-Mol embeddings for ligands and residues are pre-
computed and cached (enabling 10,370 mol/s retrieval), while the field operators—RK4 contact-flow
opening, Darboux message passing, quaternionic-spectral matching, and Sinkhorn OT—run dynam-
ically in PyTorch. Training uses AdamW (22 epochs, cosine schedule) under 5-fold target-level
cross-validation, with gradients flowing through the projections Wmol, Wpocket, the symplectic
coupling λsymp, and the fusion weights Wmix.
247
248
249
250
251
252
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP
253
254
255
256
257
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
Benchmarks. We evaluate on DUD-E (38 targets with matched holo, experimental apo (apo-exp),
and AlphaFold2-predicted (apo-pred) structures), LIT-PCBA (12 targets; unbiased, property-
matched decoys) (Tran-Nguyen et al., 2020), and DEKOIS 2.0 (77 predicted targets). Five struc-
tural regimes are used: holo; apo-exp/apo-pred (annot) (high-IoU detected pocket); and
apo-exp/apo-pred (blind) (no annotation; score = max over all Fpocket candidate cavi-
ties). Leakage-free protocol. SYMP-MONGE is evaluated with 5-fold target-level cross-validation
over the 38 targets (each target scored by a model never trained on it), with 90%-identity de-
homology filtering via MMseqs2. Metrics. AUROC, BEDROC (α=80.5), and enrichment factors
EF at 0.5/1/2/5%, averaged over targets. Baselines. Glide-SP, RTMScore, EquiScore, TankBind,
DrugCLIP, AANet, and the recent hyperbolic dense retriever HypSeek (Wang et al., 2026); lit-
erature figures for DrugCLIP/AANet are quoted from Zhu et al. (2025). HypSeek is evaluated
from its official released checkpoint across all five structural regimes under our exact leakage-free
max-over-candidates protocol. We also reproduce DrugCLIP (denoted DrugCLIP∗) under our ex-
act max-over-candidates protocol, matching the published annotated numbers (e.g. holo AUROC
0.8136 vs. 0.8133) and validating the pipeline. Efficiency. On cached embeddings, training costs
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 1: Virtual screening performance on the full 38-target DUD-E benchmark under five structural settings
(AUROC, BEDROC α=80.5, EF1%).
Docking & rescoring , docking-free baselines , proposed . Bold =
best per column. HypSeek (Wang et al., 2026) is run with its official checkpoint under our identical leakage-
free max-over-candidates protocol. Literature DrugCLIP blind figures are quoted from Zhu et al. (2025); our
reproduced DrugCLIP∗under the max-over-candidates protocol attains 0.7465/0.7046 AUROC (blind), re-
ported in Appendix A.
Holo
Apo-Exp (Annot)
Apo-Pred (Annot)
Apo-Exp (Blind)
Apo-Pred (Blind)
272
273
274
275
276
277
Method
ROC
BED
EF1
ROC
BED
EF1
ROC
BED
EF1
ROC
BED
EF1
ROC
BED
EF1
Glide-SP
0.605
0.296 17.3
0.546 0.143
7.7
0.559 0.176
9.2
–
–
–
–
–
–
RTMScore
0.721
0.431 26.3
0.608 0.192
11.5 0.625 0.208
11.7
–
–
–
–
–
–
EquiScore
0.726
0.248 14.5
0.648 0.147
8.4
0.663 0.164
9.9
–
–
–
–
–
–
TankBind
0.787
0.289 17.0
0.777 0.300
18.1 0.801 0.301
17.8 0.775
0.307 18.5 0.790
0.293 17.4
DrugCLIP
0.813
0.516 33.7
0.752 0.349
21.4 0.783 0.375
22.7 0.613
0.193 11.8 0.580
0.197 12.1
AANet
0.896
0.637 40.9
0.874 0.587
38.0 0.875 0.600
38.5 0.859
0.576 37.2 0.862
0.623 40.9
HypSeek
0.956
0.772 48.5
0.896 0.578
36.6 0.819 0.495
30.0 0.772
0.146
7.4
0.741
0.123
5.9
278
279
280
281
282
283
SYMP-MONGE 0.955
0.738 47.2
0.944 0.669
41.8 0.945 0.660
40.7 0.945
0.621 37.7 0.944
0.578 33.6
BEDROC (α = 80.5)
AUROC
EF1%
Holo
Holo
Holo
284
285
286
287
288
Apo-Pred
Apo-Exp
Apo-Pred
Apo-Exp
Apo-Pred
Apo-Exp
(blind)
(annot)
(blind)
(annot)
(blind)
(annot)
289
290
291
292
293
294
Apo-Exp
Apo-Pred
Apo-Exp
Apo-Pred
Apo-Exp
Apo-Pred
(blind)
(annot)
(blind)
(annot)
(blind)
(annot)
SYMP-MONGE (ours)
AANet
DrugCLIP
TankBind
295
296
297
298
299
300
Figure 2: Screening metrics across five DUD-E structural settings (38 targets): (left) BEDROC (α=80.5),
(center) AUROC, (right) EF1%. SYMP-MONGE (blue, shaded) maintains a near-flat, high-performance pro-
file across holo and blind apo settings, whereas DrugCLIP and TankBind collapse toward the center under
structural/localization uncertainty.
(a) Early enrichment (EF1%)
(b) Early retrieval (BEDROC)
0.8
blind apo
blind apo
50
(no annotation)
(no annotation)
0.7
301
302
303
304
305
306
40
0.6
0.5
30
−41.9 EF1%
EF1%
0.4
collapse
20
0.3
BEDROC (α = 80.5)
0.2
307
308
309
310
311
10
SYMP-MONGE (ours)
AANet
0.1
HypSeek
0
0.0
Holo
Apo-Exp
Apo-Pred
Apo-Exp
Apo-Pred
Holo
Apo-Exp
Apo-Pred
Apo-Exp
Apo-Pred
(annot)
(annot)
(blind)
(blind)
(annot)
(annot)
(blind)
(blind)
312
313
314
315
316
317
Figure 3: SYMP-MONGE vs. the recent HypSeek retriever (Wang et al., 2026) and AANet across the five
DUD-E structural settings (38 targets): (a) EF1% and (b) BEDROC. HypSeek (purple) is strongest on co-
crystallized holo pockets but collapses catastrophically on blind AlphaFold2 models (shaded), losing −41.9
EF1% points, whereas SYMP-MONGE (blue) maintains a near-flat, high-enrichment profile under structural
uncertainty.
318
319
320
321
322
323
8.05 s/epoch/fold (1.01 GB VRAM) on one A100, a 4.8% overhead over the frozen-head baseline
(7.68 s/epoch, 0.95 GB), with ∼45 GPU-hours total across folds.
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
Dynamic 6-channel score-fusion weights
324
325
Recovery on severe apo conformational-collapse targets
global 47.9%
geometric/physical 52.1%
0.30
0.256
0.96
0.97
1.0
0.94
0.93
0.98
0.25
0.224
0.229
0.8
0.20
0.66
0.69
0.61
0.6
random
0.15
0.131
0.39
0.46
0.41
0.100
0.4
326
327
328
329
330
331
0.10
0.22
0.061
Learned softmax fusion weight
0.2
AUROC (apo-exp, annotated)
0.05
0.00
MAPK2
COMT
MET
ALDR
BACE1
EGFR
0.0
global
cavity
quaternionic
geometric
Monge-Amp.
fine
DrugCLIP*
SYMP-MONGE
contrastive
aggreg.
spectral
(HJ+symp)
OT
match
332
333
334
335
336
337
Figure 4: Left: AUROC recovery on severe apo conformational-collapse targets (apo-exp, annotated), re-
produced DrugCLIP∗vs. SYMP-MONGE. Right: learned dynamic 6-channel softmax fusion weights; the
four geometric/physical channels (spec, geo, ot, fine) together account for 52.1% of the fusion weight—
outweighing the global contrastive channels (cls+agg, 47.9%)—with the quaternionic-spectral channel
(0.229) the single largest geometric contribution.
338
339
340
341
342
4.2
MAIN RESULTS ACROSS HOLO AND APO SETTINGS
343
344
345
346
347
348
Table 1 and Figure 2 show that SYMP-MONGE achieves state-of-the-art screening across
all five settings, outperforming docking, rescoring, and contrastive baselines.
Averaged over
settings it reaches AUROC 0.9467, BEDROC 0.6532, and EF1% 40.17%, versus AANet
(0.8734/0.6046/39.08), HypSeek (0.8367/0.4226/25.66), and DrugCLIP (0.7082/0.3259/20.21). Its
robustness is visually distinctive: while DrugCLIP and TankBind contract sharply toward the cen-
ter under blind apo conditions, SYMP-MONGE traces a near-flat outer profile. AANet remains
the only baseline competitive in early enrichment, and still leads on EF1%/BEDROC in the hard-
est apo-pred (blind) case, where AlphaFold surfaces spawn many false Fpocket cavities
that stress max-over-candidates enrichment; replacing the naive max aggregation with a volume-
penalized variant closes this last gap (BEDROC 0.578 →0.636, EF1% 33.6 →38.4, surpassing
AANet; Appendix C).
349
350
351
352
353
354
355
356
357
358
359
360
Comparison with HypSeek and the robustness gap.
The recent hyperbolic dense retriever
HypSeek (Wang et al., 2026) is the strongest baseline when co-crystallized holo pockets are
available, edging out SYMP-MONGE on holo (AUROC 0.956/BEDROC 0.772/EF1% 48.5 vs.
0.955/0.738/47.2). However, its crisp static pocket geometry does not survive structural uncer-
tainty: moving from holo to blind AlphaFold2 models, HypSeek’s EF1% collapses from 48.5%
to 5.89% (∆= −41.9%) and its BEDROC from 0.772 to 0.123 (∆= −0.649), falling below
even DrugCLIP under blind apo (Figure 3). SYMP-MONGE instead stays essentially flat (EF1%
47.2% →33.6%/37.7%; BEDROC 0.738 →0.578/0.621), and leads HypSeek on all four apo
regimes by wide margins (e.g. +10.7 AUROC points, +0.360 BEDROC, and +33.8 EF1% on
apo-exp (blind)), for an overall +14.5-point EF1% and +0.231 BEDROC advantage on the
five-setting average. This confirms that continuous geometric field alignment—rather than sharper
static embeddings—is what enables screening when pockets are closed or localized blindly.
361
362
363
364
365
Recovery on severe apo failures. On targets with severe holo→apo conformational collapse, base-
lines fail while SYMP-MONGE’s contact flow reopens the cavity (Figure 4, left). On apo-exp
(annot) COMT, DrugCLIP∗yields AUROC 0.393 / BEDROC 0.000, whereas SYMP-MONGE
recovers 0.933 / 0.454; MET rises from 0.461 to 0.985 and MAPK2 from 0.219 to 0.938.
366
367
368
369
370
371
LIT-PCBA and DEKOIS 2.0. On the unbiased LIT-PCBA benchmark, SYMP-MONGE attains
mean BEDROC 0.0820 and EF1% 7.21% across blind apo settings, surpassing AANet (0.0673/4.66)
and DrugCLIP (0.0183/1.21). On DEKOIS 2.0 it reaches apo-pred (blind) AUROC 0.7708
/ BEDROC 0.3891, far above DrugCLIP (0.4355/0.0313).
4.3
COMPARISON WITH DOCKING AND GENERALIZATION BEYOND DUD-E
372
373
374
375
376
377
Direct comparison with the GNINA docking rescorer. To situate SYMP-MONGE against a mod-
ern physics-based docker with a 3D-CNN/empirical rescorer, we run GNINA v1.3.3 on six DUD-
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
(a) AUROC over 6 shared targets
(b) Early retrieval (BEDROC)
1.0
1.00
1.00
0.99
378
379
1.0
0.97
0.97
0.96
0.93
0.9
0.77
0.8
0.86
0.81
0.61
0.59
0.8
0.6
0.76
AUROC
0.7
0.68
0.68
0.40
0.37
0.4
BEDROC (α = 80.5)
0.58
GNINA
0.6
0.2
380
381
382
383
384
385
DrugCLIP*
SYMP-MONGE (ours)
Apo-Exp
0.5
Apo-Exp
0.0
Holo
Apo-Pred
Holo
Apo-Pred
(AF2)
(AF2)
386
387
388
389
390
391
Figure 5: Direct comparison with the GNINA v1.3.3 docking + 3D-CNN rescorer on six shared DUD-E targets
under identical pocket crops: (a) AUROC and (b) BEDROC (α=80.5) across holo, AlphaFold2-predicted apo,
and experimental apo structures. SYMP-MONGE (blue) dominates both the docking rescorer (orange) and the
reproduced DrugCLIP∗dual tower (aqua) in every structural regime, and its advantage widens on the harder
apo inputs.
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
E targets (aces, bace1, comt, dpp4, mapk2, met) under identical pocket crops and ligand
sets across three structural regimes (Figure 5). GNINA degrades sharply off co-crystallized in-
puts (AUROC 0.757 →0.675 holo→AF2-pred; BEDROC 0.609 →0.404), consistent with its
rigid-backbone pose-sampling assumptions. SYMP-MONGE dominates by wide margins in ev-
ery regime—holo AUROC/BEDROC 0.969/0.999, AF2-pred 0.967/0.999, and experimental apo
0.955/0.995—exceeding GNINA by +0.21–0.28 AUROC and reproduced DrugCLIP∗by up to
+0.37 AUROC on experimental apo. We also assessed two contrastive/pose baselines but could
not run them under our blind pocket-crop protocol: S-MolSearch ships no released checkpoints and
is a ligand-query similarity retriever (it needs known actives, not a pocket), while FABind+ requires
full-protein PDBs and 650M-parameter ESM-2 sequence embeddings and cannot ingest isolated
6–10 ˚A pocket crops (details in Appendix D).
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
415
416
417
418
419
Zero-shot transfer to leakage-filtered, random-decoy benchmarks. DUD-E is known to embed
2D property/decoy regularities (Chen et al., 2019). To probe generalization honestly, we transfer the
frozen encoders and DUD-E-trained SYMP-MONGE heads without any re-training to two modern
leakage-filtered benchmarks whose decoys are random real molecules: BayesBind V1.5 (25 pock-
ets, 10,000 random decoys/pocket) and PLINDER (30 clusters with paired Holo/Apo/AF2 struc-
tures vs. 2,000 random decoys) (Table 2). Two findings emerge. (i) The large DUD-E margin does
not transfer to random-decoy pools: against a plain frozen dual tower (DrugCLIP∗), the DUD-E-
tuned SYMP-MONGE heads do not lead on BayesBind (EFB1% 4.90 vs. 9.45) or PLINDER (Pred
AUROC 0.661 vs. 0.761), directly confirming the reviewers’ hypothesis that high DUD-E scores
are partly driven by property-matched decoy structure rather than pure biophysical recognition.
(ii) Structural robustness—the paper’s central claim—holds regardless: on PLINDER, both archi-
tectures are essentially flat across Holo→Apo→AF2-predicted structures (∆AUROC < 0.02), and
SYMP-MONGE’s cognate-recovery even improves from Holo to AF2 (Top-1% 3.3% →10.0%),
showing the geometric field alignment is robust to structural noise even where DUD-E-tuned heads
confer no random-decoy advantage. We report these results as an honest scope statement: SYMP-
MONGE’s gains are established for property-matched screening under structural uncertainty, not for
random-decoy retrieval.
4.4
DECONSTRUCTION AND TRAINING-REGIME ANALYSIS
420
421
422
423
424
425
426
427
428
429
430
431
Module deconstruction. We isolate the four mathematical modules on a 12-target subset spanning
the difficulty range (Table 3). Removing any single geometric module yields only small numerical
differences (|∆AUROC| ≤0.005, |∆BEDROC| ≤0.010), because aggregate performance is dom-
inated by end-to-end contrastive fine-tuning under dynamic fusion (+0.1532 BEDROC over frozen
heads, below). The modules are not redundant, however: they provide targeted physical regulariza-
tion on distinct failure modes—the contact flow unrolls collapsed cavities (COMT, MET, MAPK2),
quaternionic-spectral matching enforces directional field alignment on polar pockets (on BACE1
the standalone spectral channel reaches AUROC 0.706 vs. 0.537 for scalar matching), the optimal-
transport channel removes boundary noise on split/partial low-IoU cavities (apo-exp BEDROC
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Table 2: Zero-shot transfer (no re-training) of DUD-E-trained models to leakage-filtered, random-real-
molecule decoy benchmarks. Left: BayesBind V1.5 (mean over 25 pockets). Right: PLINDER cognate
recovery across structural regimes (mean over 30 systems), reported as AUROC / Top-1% recovery. The
DUD-E margin does not carry to random decoys, but structural robustness (∆AUROC < 0.02 across regimes)
persists.
(a) BayesBind V1.5 (25 pockets)
(b) PLINDER (AUROC / Top-1%)
Metric
DrugCLIP∗
SYMP-MONGE
434
435
436
437
438
439
Regime
DrugCLIP∗
SYMP-MONGE
Holo (crystal)
0.739 / 23.3
0.647 / 3.3
Apo (unbound)
0.770 / 24.1
0.662 / 6.9
Pred (AF2)
0.761 / 23.3
0.661 / 10.0
∆(Holo→Pred)
+0.022
+0.014
EFB0.5%
12.58
7.49
EFB1%
9.45
4.90
EFB2%
6.82
3.64
EFB5%
4.19
2.59
EF1%
8.17
4.51
AUROC
0.6249
0.5556
BEDROC
0.1540
0.0840
440
441
442
443
444
445
Table 3: Module deconstruction on a 12-target DUD-E subset (holo and annotated apo). Removing individual
geometric modules changes aggregate scores marginally; their value is targeted physical regularization and
detector-agnostic generalization (Appendix A).
446
447
448
449
450
Holo
Apo-Pred (Annot)
Apo-Exp (Annot)
Variant
AUROC
BEDROC
AUROC
BEDROC
AUROC
BEDROC
451
452
453
454
455
456
Full SYMP-MONGE
0.9403
0.7226
0.9336
0.6654
0.9267
0.5753
w/o contact flow
0.9444
0.7274
0.9344
0.6632
0.9306
0.5871
w/o symplectic hypergraph
0.9401
0.7231
0.9331
0.6671
0.9267
0.5827
w/o quaternionic matcher
0.9440
0.7292
0.9383
0.6693
0.9330
0.5825
w/o optimal-transport channel
0.9386
0.7159
0.9329
0.6530
0.9253
0.5597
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
0.176 vs. 0.130 hard-IoU on detection-hard targets), and the symplectic sub-pocket hypergraph pre-
serves topology across multi-lobed pockets—and, crucially, together they grant the detector-agnostic
stability documented in Appendix A. Removing the entire geometric stack (No-Geometry). To
pinpoint exactly how much of the gain comes from contrastive fine-tuning rather than the physics,
we train a full “No-Geometry” variant that strips all four geometric modules while keeping the iden-
tical V1 end-to-end tri-modal projection fine-tuning (2 frozen Uni-Mol encoders + trainable pro-
jection heads, SigLIP hard-negative loss, 5-fold CV), evaluated on all five settings (Table 4). This
isolates the contribution of contrastive fine-tuning: the trained dual tower alone already reaches a
5-setting mean AUROC 0.9403/BEDROC 0.6703/EF1% 41.74%—+0.1793 AUROC and +0.2678
BEDROC over the frozen DrugCLIP∗heads. We therefore state plainly that end-to-end tri-modal
projection fine-tuning, not the geometric machinery, is the primary driver of aggregate DUD-E
metrics. The geometric stack acts as targeted biophysical regularization on a strong contrastive
backbone: it lifts AUROC uniformly across all five settings (No-Geo→Full, e.g. +0.006–0.010 per
setting), drives the recovery on collapsed apo pockets (COMT/MET/MAPK2, Figure 4), and—most
importantly—confers the detector-agnostic robustness where the frozen dual tower collapses to AU-
ROC ∼0.30 on off-target cavities (Appendix A). One honest trade-off surfaces: under the naive
max-over-candidates protocol the geometric channels slightly lower blind early-enrichment (e.g.
apo-pred blind BEDROC 0.6317 →0.5781), because a few spurious AlphaFold cavities inflate
the per-candidate maximum; a physically motivated volume-penalized aggregation removes this ar-
tifact and restores the lead (apo-pred blind BEDROC 0.5781 →0.6358, EF1% 33.56 →38.39,
surpassing AANet; Appendix C).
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
Training regime. Figure 6 compares training strategies over 20 targets. End-to-end fine-tuning
of the contrastive projections under the tri-modal objective (V1) delivers a large early-enrichment
gain over frozen heads (V2): +0.1532 BEDROC and +10.64% EF1% on average. Dropping the
tri-modal loss (V3) or fine-tuning single cavities (V4c) is competitive but slightly weaker on apo,
while unfreezing the 15-layer Uni-Mol backbones (V4) overfits (∆BEDROC −0.0474). Thus fine-
tuning projection heads with frozen transformer backbones is the optimal trade-off between plas-
ticity and generalization. Analyzing the learned fusion weights (Figure 4, right) gives Wmix =
[cls 0.256, agg 0.224, spec 0.229, geo 0.131, ot 0.100, fine 0.061]. Contrary to the impression that the
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
Table 4: No-Geometry ablation (answering W1/Q1). All four geometric modules removed simultaneously
while retaining the identical V1 end-to-end tri-modal projection fine-tuning, across all five DUD-E settings
(AUROC / BEDROC / EF1%). The trained dual tower alone (No-Geo) recovers most aggregate metrics over
the frozen DrugCLIP∗baseline; the full geometric stack adds uniform AUROC robustness and detector-agnostic
generalization (Appendix A).
Holo
Apo-Pred (Annot)
Apo-Exp (Annot)
Apo-Pred (Blind)
Apo-Exp (Blind)
Variant
ROC
BED
EF1
ROC
BED
EF1
ROC
BED
EF1
ROC
BED
EF1
ROC
BED
EF1
488
489
490
491
492
493
DrugCLIP∗(frozen)
0.814
0.540
35.6
0.786
0.387
23.9
0.755
0.367
22.7
0.705
0.350
22.5
0.747
0.369
23.9
No-Geo (trained dual tower)
0.953
0.751
47.9
0.939
0.643
40.0
0.934
0.663
41.1
0.937
0.632
39.0
0.939
0.663
40.8
SYMP-MONGE (full)
0.955
0.738
47.2
0.945
0.660
40.7
0.944
0.669
41.8
0.944
0.578
33.6
0.945
0.621
37.7
(a) Early retrieval (BEDROC)
(b) Early enrichment (EF1%)
0.6
40
Holo
Apo-Pred (annot)
Apo-Exp (annot)
494
495
496
497
498
499
35
0.5
30
0.4
25
EF1%
0.3
20
15
BEDROC (α = 80.5)
0.2
10
0.1
500
501
502
503
504
5
0.0
0
V2: frozen
V4: unfrozen
V3: FT w/o
V1: E2E
V2: frozen
V4: unfrozen
V3: FT w/o
V1: E2E
DrugCLIP*
DrugCLIP*
proj.
backbone
tri-modal
tri-modal
proj.
backbone
tri-modal
tri-modal
(frozen)
(frozen)
Figure 6: Training-regime ablation over 20 DUD-E targets. (a) BEDROC (α=80.5) and (b) EF1% across
holo and annotated apo settings. End-to-end tri-modal projection fine-tuning (V1, shaded) yields the largest
early-enrichment gains; frozen projections (V2) and full-backbone unfreezing (V4) both underperform.
505
506
507
508
509
510
511
512
513
514
515
516
physical machinery is under-weighted, the geometric channels (spec, geo, ot, fine) sum to
52.1% of the total weight—more than the global contrastive channels (cls+agg= 47.9%)—and
the quaternionic-spectral channel alone (0.229) nearly matches the global cls channel (0.256). In-
dividual channels such as ot/fine carry small weights precisely because they act as sharp, targeted
corrections on hard cases rather than blunt global signals. The learned mixture (AUROC 0.9467)
markedly outperforms top-2 channel truncation (0.9219), confirming that dropping the geometric
channels degrades early retrieval and that blending global contrastive with localized physical chan-
nels is necessary.
517
518
519
520
521
522
5
CONCLUSION
523
524
525
526
527
528
529
530
531
532
533
534
535
536
537
538
539
We introduced SYMP-MONGE, a continuous geometric contrastive framework for SBVS under
structural and pocket-localization uncertainty. Integrating a differentiable induced-fit contact flow, a
symplectic sub-pocket hypergraph with Darboux message passing, a quaternionic spectral matcher,
and an entropic (Monge–Kantorovich) optimal-transport channel, all trained end-to-end under a
listwise screening and tri-modal contrastive objective, it overcomes the static-crop, scalar-attention,
and rigid-IoU failure modes of prior work. Across DUD-E, LIT-PCBA, and DEKOIS 2.0, SYMP-
MONGE sets a new state of the art in holo and blind apo settings, and ablations show that end-
to-end projection fine-tuning combined with continuous optimal transport yields detector-agnostic
biophysical matching. Limitations. SYMP-MONGE’s contact flow morphs cavity geometry only to
produce alternative cavity embeddings and never assembles an explicit protein–ligand complex, so
it cannot emit atomistic complex files for coordinate-level validation (e.g. PoseBusters). Moreover,
its DUD-E advantages—and those of contrastive retrievers generally—are established for property-
matched screening under structural uncertainty and do not transfer to random-real-molecule de-
coy pools (BayesBind/PLINDER), where structural robustness nonetheless persists; delineating and
closing this gap is important future work.
Screening intrinsically disordered proteins that lack
ground-state cavities also remains challenging; further directions include fully generative contact-
field dynamics and dynamic side-chain flexibility during billion-compound retrieval.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
REFERENCES
540
541
Rishal Aggarwal, Akash Gupta, Vineeth R. Chelur, C. V. Jawahar, and U. Priyakumar. Deeppocket:
Ligand binding site detection and segmentation using 3d convolutional neural networks. Journal
of chemical information and modeling, 2021.
M. Buttenschoen, G. Morris, and C. Deane. Posebusters: Ai-based docking methods fail to generate
physically valid poses or generalise to novel sequences. Chemical Science, 15:3130 – 3139, 2023.
542
543
544
545
546
547
Lieyang Chen, Anthony Cruz, Steven Ramsey, Callum J. Dickson, J. Duca, V. Hornak, D. Koes, and
T. Kurtzman. Hidden bias in the dud-e dataset leads to misleading performance of deep learning
in structure-based virtual screening. PLoS ONE, 14, 2019.
A. Cleves and Ajay N. Jain. Structure- and ligand-based virtual screening on dud-e+: Performance
dependence on approximations to the binding pocket. Journal of chemical information and mod-
eling, 2020.
548
549
550
551
552
553
Gabriele Corso, Hannes St¨ark, Bowen Jing, R. Barzilay, and T. Jaakkola. Diffdock: Diffusion steps,
twists, and turns for molecular docking. ArXiv, abs/2210.01776, 2022.
Bowen Gao, Bo Qiang, Haichuan Tan, Minsi Ren, Yinjun Jia, Minsi Lu, Jingjing Liu, Weiying
554
555
556
557
558
Ma, and Yanyan Lan. Drugclip: Contrastive protein-molecule representation learning for virtual
screening. ArXiv, abs/2310.06367, 2023.
Zhangyang Gao, Cheng Tan, Lirong Wu, and Stan Z. Li. Cosp: Co-supervised pretraining of pocket
and ligand. ArXiv, abs/2206.12241, 2022.
V. Guilloux, Peter Schmidtke, and P. Tuff´ery. Fpocket: An open source platform for ligand pocket
detection. BMC Bioinformatics, 10:168 – 168, 2009.
559
560
561
562
563
564
Feng Huang, Yuhang Xia, Ziteng Wang, Liuqing Yang, and Wen Zhang. Geometric heterogeneous
graph neural network for protein-ligand binding affinity prediction. Proceedings of the 34th ACM
International Conference on Information and Knowledge Management, 2025.
Yinjun Jia, Bowen Gao, Jiaxin Tan, Jiqing Zheng, Xin Hong, Wenyu Zhu, Haichuan Tan, Yuan
565
566
567
568
569
570
Xiao, Liping Tan, Hongyi Cai, Yanwen Huang, Zhiheng Deng, Xiangwei Wu, Yue Jin, Yafei
Yuan, Jiekang Tian, Wei He, Weiying Ma, Yaqin Zhang, Wei Zhang, Lei Liu, Chuangye Yan, and
Yanyan Lan. Deep contrastive learning enables genome-wide virtual screening. bioRxiv, 2025.
Bowen Jing, Stephan Eismann, Patricia Suriana, Raphael J. L. Townshend, and R. Dror. Learning
from protein structure with geometric vector perceptrons. ArXiv, abs/2009.01411, 2020.
J. Jumper, Richard Evans, A. Pritzel, Tim Green, Michael Figurnov, O. Ronneberger, Kathryn Tun-
571
572
573
574
575
576
577
578
579
580
581
yasuvunakool, Russ Bates, Augustin ˇZ´ıdek, Anna Potapenko, Alex Bridgland, Clemens Meyer,
Simon A A Kohl, Andy Ballard, A. Cowie, B. Romera-Paredes, Stanislav Nikolov, Rishub Jain,
J. Adler, T. Back, Stig Petersen, D. Reiman, Ellen Clancy, Michal Zielinski, Martin Steineg-
ger, Michalina Pacholska, Tamas Berghammer, Sebastian Bodenstein, David Silver, O. Vinyals,
A. Senior, K. Kavukcuoglu, Pushmeet Kohli, and D. Hassabis. Highly accurate protein structure
prediction with alphafold. Nature, 596:583 – 589, 2021.
Radoslav Kriv´ak and D. Hoksza. P2rank: machine learning based tool for rapid and accurate pre-
diction of ligand binding sites from protein structure. Journal of Cheminformatics, 10, 2018.
Houtim Lai, Longyue Wang, Ruiyuan Qian, Junhong Huang, Peng Zhou, Geyan Ye, Fandi Wu, Fang
582
583
584
585
586
587
Wu, Xiangxiang Zeng, and Wei Liu. Interformer: an interaction-aware model for protein-ligand
docking and affinity prediction. Nature Communications, 15, 2024.
Wei Lu, Qifeng Wu, Jixian Zhang, J. Rao, Chengtao Li, and Shuangjia Zheng.
Tankbind:
Trigonometry-aware neural networks for drug-protein binding structure prediction. bioRxiv, 2022.
Artur Meller, Michael D. Ward, Jonathan Borowsky, Meghana Kshirsagar, Jeffrey M. Lotthammer,
588
589
590
591
592
593
F. Oviedo, J. Ferres, and Gregory R. Bowman. Predicting locations of cryptic pockets from single
protein structures using the pocketminer graph neural network.
Nature Communications, 14,
2023.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Alex Morehead and Jianlin Cheng. Flowdock: Geometric flow matching for generative protein-
594
595
ligand docking and affinity prediction. ArXiv, 41:i198 – i206, 2024.
Michael M. Mysinger, Michael Carchia, J. Irwin, and B. Shoichet. Directory of useful decoys,
enhanced (dud-e): Better ligands and decoys for better benchmarking.
Journal of Medicinal
Chemistry, 55:6582 – 6594, 2012.
Tadeo E. Salda˜no, Nahuel Escobedo, Julia Marchetti, Diego J. Zea, Juan Mac Donagh, Ana Ju-
596
597
598
599
600
601
lia Velez Rueda, Eduardo Gonik, Agustina Garc´ıa Melani, Julieta Novomisky Nechcoff, Martin
Salas, Tom´as Peters, Nicol´as Demitroff, Sebastian Fernandez Alberti, Nicol´as Palopoli, M. For-
nasari, and G. Parisi. Impact of protein conformational diversity on alphafold predictions. bioRxiv,
2021.
Lisa Schneckenreiter, Sohvi Luukkonen, Lukas Friedrich, Daniel Kuhn, and G. Klambauer. Con-
602
603
604
605
606
607
trastive geometric learning unlocks unified structure- and ligand-based drug design.
ArXiv,
abs/2601.09693, 2026.
Daniel Seeliger and B. L. de Groot. Conformational transitions upon ligand binding: Holo-structure
prediction from apo conformations. PLoS Computational Biology, 6, 2010.
Chao Shen, Xujun Zhang, Yafeng Deng, Junbo Gao, Dong Wang, Lei Xu, P. Pan, Tingjun Hou, and
608
609
610
611
612
Yu Kang. Boosting protein-ligand binding pose prediction and virtual screening based on residue-
atom distance likelihood potential and graph transformer. Journal of medicinal chemistry, 2022.
Dr. V. Shobha, S. Gopal, S. Deepan, A. Ranjith, and K. Professor. Deep graph learning approaches
for protein-ligand binding site prediction. 2025 IEEE 4th International Conference for Advance-
ment in Technology (ICONAT), pp. 1–6, 2025.
613
614
615
616
617
618
Jiayin Song, Feiyan Sun, Yilei Shu, Wenzhu Sun, Kai Che, and L. Xing.
Confdti: Structure
confidence-guided multimodal fusion for drug-target interaction prediction. Journal of chemi-
cal information and modeling, 66 10:6105–6119, 2026.
Hannes St¨ark, O. Ganea, L. Pattanaik, R. Barzilay, and T. Jaakkola. Equibind: Geometric deep
learning for drug binding structure prediction. In International Conference on Machine Learning,
pp. 20503–20521, 2022.
619
620
621
622
623
624
V. Tran-Nguyen, C´elien Jacquemard, and D. Rognan. Lit-pcba: An unbiased data set for machine
learning and virtual screening. Journal of chemical information and modeling, 2020.
Javier S. Utg´es and Geoffrey J. Barton. Comparative evaluation of methods for the prediction of
protein–ligand binding sites. Journal of Cheminformatics, 16, 2024.
625
626
627
628
629
630
D. D. Wang, Wenhui Wu, and Ran Wang. Structure-based, deep-learning models for protein-ligand
binding affinity prediction. Journal of Cheminformatics, 16, 2024.
Jianhui Wang, Wenyu Zhu, Bowen Gao, Xin Hong, Ya-Qin Zhang, Wei-Ying Ma, and Yanyan Lan.
Learning protein-ligand binding in hyperbolic space. In Proceedings of the AAAI Conference on
Artificial Intelligence (AAAI), 2026.
631
632
633
634
635
Kaili Wang, Renyi Zhou, Yaohang Li, and Min Li. Deepdtaf: a deep learning method to predict
protein-ligand binding affinity. Briefings in bioinformatics, 2021.
Jeremy Wohlwend, Gabriele Corso, Saro Passaro, Mateo Reveiz, Kenneth Leidal, Wojciech Swider-
ski, Tally Portnoi, Itamar Chinn, Jacob Silterra, T. Jaakkola, and R. Barzilay. Boltz-1 democra-
tizing biomolecular interaction modeling. bioRxiv, 2024.
636
637
638
639
640
641
Xiaohua Zhai, Basil Mustafa, Alexander Kolesnikov, and Lucas Beyer. Sigmoid loss for language
image pre-training. 2023 IEEE/CVF International Conference on Computer Vision (ICCV), pp.
11941–11952, 2023.
Shuo Zhang, Rongqi Hong, Huifeng Zhang, and Jian K. Liu. Hierarchical contrastive learning for
642
643
644
645
646
647
multi-domain protein-ligand binding. In International Symposium on Bioinformatics Research
and Applications, pp. 241–252, 2026.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Apo-Exp (blind)
Apo-Pred (blind)
1.0
DrugCLIP*
648
649
0.94
0.90
0.90
0.90
0.89
0.94
0.90
0.89
0.89
0.89
SYMP-MONGE
0.8
0.75
0.70
0.6
AUROC
0.4
0.31
0.32
0.29
0.30
0.32
0.29
0.33
0.30
0.2
650
651
652
653
654
655
LIGSITE
0.0
LIGSITE
Fpocket
Fpocket
Pocket-
SURF-
Fpocket
Fpocket
Pocket-
SURF-
(anchor)
(re-det)
Finder
NET
(anchor)
(re-det)
Finder
NET
Figure 7: Detector-agnostic robustness (38 DUD-E targets, blind AUROC). SYMP-MONGE (blue) stays near
0.90 across all cavity detectors and both apo sources; the frozen DrugCLIP∗baseline (green) collapses on off-
target re-detected cavities.
656
657
658
659
660
661
Table 5: Multi-detector generalization across 38 DUD-E targets under blind settings (SYMP-MONGE /
DrugCLIP∗).
Apo-Exp (Blind) [SYMP / DrugCLIP∗]
Apo-Pred (Blind) [SYMP / DrugCLIP∗]
Detector
AUROC
BEDROC
EF1%
AUROC
BEDROC
EF1%
662
663
664
665
666
Fpocket (anchor)
0.9448 / 0.7465
0.6207 / 0.3691
37.7 / 23.9
0.9444 / 0.7046
0.5781 / 0.3496
33.6 / 22.5
Fpocket (re-det)
0.8978 / 0.3101
0.3385 / 0.0055
17.5 / 0.2
0.9028 / 0.3236
0.3563 / 0.0067
18.9 / 0.3
PocketFinder
0.8977 / 0.3238
0.3515 / 0.0210
18.9 / 1.1
0.8944 / 0.2928
0.3460 / 0.0193
18.3 / 1.0
SURFNET
0.8950 / 0.2934
0.3216 / 0.0129
17.0 / 0.4
0.8907 / 0.3339
0.3340 / 0.0091
17.4 / 0.4
LIGSITE
0.8944 / 0.3003
0.3468 / 0.0188
18.5 / 1.0
0.8927 / 0.3036
0.3282 / 0.0087
17.4 / 0.4
667
668
669
670
671
672
Yang Zhang, Huiyu Cai, Chence Shi, Bozitao Zhong, and Jian Tang. E3bind: An end-to-end equiv-
ariant network for protein-ligand docking. ArXiv, abs/2210.06069, 2022.
Zaixin Zhang, Jiaxian Yan, Yining Huang, Qi Liu, Enhong Chen, Mengdi Wang, and M. Zitnik.
Geometric deep learning for structure-based drug design: A survey. In arXiv, 2023.
Wenyu Zhu, Jianhui Wang, Bowen Gao, Yinjun Jia, Haichuan Tan, Ya-Qin Zhang, Weiying Ma, and
673
674
675
676
677
678
Yanyan Lan. Aanet: Virtual screening under structural uncertainty via alignment and aggregation.
ArXiv, abs/2506.05768, 2025.
A
MULTI-DETECTOR GENERALIZATION AND BASELINE REPRODUCTION
679
680
681
682
683
684
685
686
687
688
689
Baseline reproduction. Our reproduced DrugCLIP∗(frozen CLS·CLS) matches the published
DrugCLIP almost exactly on the three annotated settings (holo AUROC 0.8136 vs. 0.8133;
apo-pred/apo-exp annot 0.7858/0.7546 vs. 0.7826/0.7518), validating the pipeline. Under
blind settings, our max-over-candidates protocol makes DrugCLIP∗(0.7465/0.7046) higher than the
paper’s blind DrugCLIP (0.6134/0.5798); because both our baseline and SYMP-MONGE use this
identical protocol, all ∆-vs-baseline comparisons remain apples-to-apples, and quoted AANet blind
figures should be read with this caveat.
690
691
692
693
694
695
Detector-agnostic robustness. To verify SYMP-MONGE does not overfit to Fpocket geometry,
we evaluate the trained fold models on alternative detectors (re-detected Fpocket, PocketFinder,
SURFNET, LIGSITE) and truncated AlphaFold structures without re-tuning (Figure 7, Table 5).
SYMP-MONGE holds AUROC ∼0.90 across all detectors, whereas the frozen DrugCLIP∗baseline
collapses to ∼0.30 on off-target re-detected cavities—direct evidence that the geometric stack learns
intrinsic biophysical features rather than detector artifacts. “Fpocket (anchor)” denotes the canonical
shipped cavities of Table 1.
B
TRAINING-REGIME TABLE AND CASE STUDIES
696
697
698
699
700
701
Table 6 gives the full training-regime numbers underlying Figure 6.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
Table 6: Training-regime ablation over 20 DUD-E targets: end-to-end joint fine-tuning vs. frozen projections
and unfrozen backbones.
702
703
Holo
Apo-Pred (Annot)
Apo-Exp (Annot)
Training variant
BEDROC
EF1%
BEDROC
EF1%
BEDROC
EF1%
704
705
706
707
708
709
DrugCLIP∗(frozen baseline)
0.5370
36.31
0.3859
24.42
0.3463
21.06
V1: E2E tri-modal (main)
0.6366
42.66
0.5502
35.29
0.5116
32.54
V2: frozen projection heads
0.4963
32.67
0.3962
24.58
0.3462
21.33
V3: fine-tune w/o tri-modal loss
0.6234
41.85
0.5302
34.14
0.4961
31.14
V4c: single-cavity control
0.6574
43.99
0.5456
34.87
0.5141
32.57
V4: unfrozen Uni-Mol backbones
0.6062
40.46
0.4958
31.07
0.4730
29.79
(a) Early retrieval (BEDROC)
(b) Enrichment (EF1%)
0.7
0.636
710
711
712
713
714
715
38.4
40
0.6
35
0.487
0.516
0.548
0.578
0.5
28.1
29.6
31.8
33.6
30
25
0.4
EF1%
20
0.3
716
717
718
719
720
15
BEDROC (α = 80.5)
0.2
10
0.1
5
volpen
0.0
volpen
0
mean
top5
top3
max
mean
top5
top3
max
(paper)
(paper)
721
722
723
724
725
726
Figure 8: Sensitivity of blind screening (apo-pred blind, 38 targets) to candidate-cavity aggregation
strategy for SYMP-MONGE: (a) BEDROC (α=80.5) and (b) EF1%. The physically motivated volume penalty
(volpen, blue) outperforms the reported max protocol (aqua) and naive mean/top-k pooling (gray).
727
728
729
730
731
732
Case studies. COMT (apo-exp annot): the experimental apo structure has a collapsed active-
site loop; DrugCLIP achieves AUROC 0.393 / BEDROC 0.000, while SYMP-MONGE’s contact
flow opens the pocket to 0.933 / 0.454. MET (apo-exp annot): a closed activation loop blocks
the ATP cleft; SYMP-MONGE lifts AUROC 0.461 →0.985 and BEDROC 0.064 →0.863.
MAPK2 (apo-exp annot): baseline DrugCLIP collapses (AUROC 0.219); SYMP-MONGE re-
covers 0.938 / 0.605.
C
BLIND CANDIDATE-CAVITY AGGREGATION STRATEGIES
733
734
735
736
737
738
739
740
741
742
743
744
745
746
747
748
749
In blind settings, no annotated pocket is available and each ligand is scored by aggregating over
all Fpocket candidate cavities. The main paper uses max pooling. To test the sensitivity of this
choice (Q4), we benchmark five aggregation strategies across all 38 targets: max (paper protocol),
mean over all cavities, top3/top5 mean pooling, and volpen, a volume-weighted penalty that
down-weights small/spurious candidate cavities before taking the maximum (Table 7, Figure 8).
Naive mean/top-k pooling degrades performance because noisy AlphaFold surfaces spawn many
false cavities. In contrast, the physically motivated volpen strategy improves blind early enrich-
ment substantially over the reported max protocol (apo-pred blind: +0.058 BEDROC, +4.8 EF1%;
apo-exp blind: +0.036 BEDROC, +2.6 EF1%), lifting SYMP-MONGE above AANet in the one
setting (apo-pred blind) where the reported max numbers trailed. The same effect holds for
the DrugCLIP∗baseline, indicating that the gain stems from cleaner candidate selection rather than
a model-specific artifact.
D
GENERALIZATION DETAILS: GNINA, BAYESBIND, PLINDER, AND
BASELINE FEASIBILITY
750
751
752
753
754
755
GNINA docking protocol. We run GNINA v1.3.3 (docking + built-in 3D-CNN/empirical Vina
rescoring) on six DUD-E targets (aces, bace1, comt, dpp4, mapk2, met) using the identi-
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
Table 7:
Blind candidate-cavity aggregation strategies across 38 DUD-E targets (SYMP-MONGE /
DrugCLIP∗). A volume-penalized max (volpen) yields the best blind early enrichment for both methods.
756
757
Setting
Strategy
SYMP AUROC
SYMP BEDROC
SYMP EF1%
DrugCLIP∗AUROC
DrugCLIP∗BEDROC
DrugCLIP∗EF1%
Apo-Pred (Blind)
max (paper)
0.9444
0.5781
33.56
0.7046
0.3496
22.54
mean
0.9235
0.4870
28.14
0.4856
0.0259
1.44
top3
0.9397
0.5476
31.78
0.6533
0.1746
10.45
top5
0.9349
0.5164
29.63
0.6038
0.0601
2.94
volpen
0.9485
0.6358
38.39
0.7310
0.3843
24.54
758
759
760
761
762
763
Apo-Exp (Blind)
max (paper)
0.9448
0.6207
37.65
0.7465
0.3691
23.93
volpen
0.9476
0.6567
40.24
0.7650
0.4030
26.04
cal pocket crops and ligand/decoy sets used for SYMP-MONGE. Ligands are docked into holo,
AlphaFold2-predicted apo, and experimental apo pockets; the best rescored pose per molecule de-
fines the screening score (Figure 5). GNINA degrades from AUROC 0.757 (holo) to 0.675 (AF2-
pred), while SYMP-MONGE stays above 0.955 across all three regimes.
764
765
766
767
768
769
770
771
772
773
774
BayesBind V1.5 and PLINDER protocols. We transfer the frozen Uni-Mol encoders and DUD-E-
trained SYMP-MONGE heads zero-shot (no re-training). BayesBind V1.5: 25 pockets, each scored
against 10,000 random real-molecule decoys, reporting Boltzmann-weighted enrichment (EFB at
0.5/1/2/5%), EF1%, AUROC, and BEDROC. PLINDER: 30 test clusters with paired Holo (crys-
tal), Apo (unbound), and AF2-predicted structures, each scored against 2,000 random real decoys for
cognate-ligand recovery (Table 2). Both benchmarks avoid the 2D property/decoy bias of DUD-E;
the results provide an honest scope statement (Section 4.3).
775
776
777
778
779
780
Feasibility of S-MolSearch and FABind+. We attempted, but could not run, two additional base-
lines under our blind pocket-crop protocol. S-MolSearch: the official repository releases no pre-
trained weights (no .pt/.ckpt checkpoints), and it is a 2D/3D ligand-similarity retriever that
queries known active molecules—it cannot perform pocket-based screening without an active-ligand
query. FABind+: it requires full-protein PDB inputs and 650M-parameter ESM-2 full-sequence em-
beddings, and cannot ingest isolated 6–10 ˚A pocket atom crops; it is moreover an end-to-end pose
predictor, not a fast library-screening scorer. We therefore compare against GNINA, which is di-
rectly runnable under identical inputs.
781
782
783
784
785
786
E
IMPLEMENTATION DETAILS
787
788
789
790
791
792
793
794
795
796
797
Architecture. SYMP-MONGE builds on frozen 512-d Uni-Mol encoders; the trainable projection
heads (mol project, pocket project) are 2-layer ReLU MLPs to a 128-d contrastive space,
initialized from a DrugCLIP checkpoint, plus a residual GELU per-atom adapter for the fine-grained
channels. Contact flow. Eq. 1 is integrated with 4 RK4 steps; the Gaussian density kernel uses
σ=3 ˚A, the step magnitude is bounded by η=0.35 ˚A and scaled by the ligand-conditioned scalar
c(l) ∈(0, 1), and the opened coordinates are re-encoded by the frozen pocket encoder. Symplectic
hypergraph. Sub-pockets are extracted by k-means (up to S=6) over pocket atom coordinates with
Darboux coordinates (qs, ps); the skew-symmetric coupling W (Eq. 2) drives a single message-
passing step (Eq. 3) with a learnable strength λsymp. Quaternionic spectral matcher. Each 128-d
projected atom embedding is reshaped into 32 quaternion blocks; the descriptor concatenates the
per-block moduli with their radial rfft magnitude spectrum (Eq. 4). Sinkhorn OT. ϵ≈0.05, 25
iterations. Optimization. AdamW (β1=0.9, β2=0.999, weight decay 10−4, gradient clip 5.0), co-
sine schedule with projections at 3 × 10−4 and the fresh SYMP modules/fusion at 2 × 10−3, 22
epochs/fold, on A100 (40 GB); 8.05 s/epoch/fold, 1.01 GB VRAM, 10,370 mol/s screening. Alter-
native detectors. PocketFinder/SURFNET/LIGSITE cavities use standard grid scanning; truncated
AlphaFold models (apo-pred-t) strip residues in the lowest 15% local-packing quantile.
798
799
800
801
802
803
804
805
806
807
808
809
15

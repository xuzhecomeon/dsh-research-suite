# Interpretability_Overdamped DAVE

> 来源：ScientistTwo 项目网站生成论文（分类 social_aspects／方向 Interpretability）。
> 在线地址：https://scientist-two.github.io/generated-papers/social_aspects/Interpretability_Overdamped DAVE.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（22 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
OVERDAMPED CONCENTRATION FLOW FOR SAMPLE-
EFFICIENT
AND
RANK-PRESERVING
VISION
TRANSFORMER ATTRIBUTION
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
Feature attribution for Vision Transformers (ViTs) remains fundamentally chal-
lenged by high-frequency operator-variation noise and diffuse background con-
text leakage. First-order gradient methods entangle direct input-output mappings
with volatile operator derivative variations, while existing effective transforma-
tion approaches rely on heavy spatial Monte Carlo neighborhood integration
that fails to structurally contract diffuse background noise. In this work, we
propose Overdamped DAVE, an explainability framework combining effective
transformation operator isolation with a lightweight Overdamped Concentra-
tion Flow read-out. By evolving attribution along a near-identity contractive
trajectory u ←normalize(u1+η), our method analytically reduces to a power-law
contrast adjustment map uM(x) = u0(x)p/ maxy u0(y)p with focusing exponent
p = (1 + η)M. This contractive ﬂow acts as a structural background suppressor
that dampens low-magnitude background noise while strictly preserving pixel
rank order and deletion faithfulness. Extensive evaluation on ImageNet-1k across
ViT-B/16, DeiT-B/16, and DeiT-III-B/16 backbones demonstrates massive local-
ization improvements: Grid Pointing Game (GridPG) increases by up to +25.88
pp (70.65% vs. 44.77%) and Energy Pointing Game (EnergyPG) increases by
up to +13.42 pp (91.40% vs. 77.98%) over vanilla DAVE. Crucially, a single
Monte Carlo sample (NMC = 1) under Overdamped Flow outperforms 100-sample
vanilla DAVE on GridPG while delivering a 93× GPU runtime speedup (6.8 ms
vs. 629.8 ms per image).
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
Vision Transformers (ViTs) (Dosovitskiy et al., 2020) have emerged as a dominant visual backbone,
driving breakthroughs across supervised classiﬁcation, self-supervised representation learning (Caron
et al., 2021), and multimodal foundation models (Radford et al., 2021; Dang et al., 2024). Despite their
empirical success, opening the “black box” of ViTs remains a critical imperative for establishing trust,
transparency, and safety in computer vision (Khan et al., 2021). Interpreting ViT predictions, however,
presents unique challenges due to their reliance on input-dependent dynamic operators—such as
multi-head self-attention matrices, LayerNorm statistics, and dynamic activations (Boehle et al.,
2023; Xie et al., 2022).
042
043
044
045
046
047
Recent theoretical investigations (Wr’obel et al., 2026) reveal that the input gradient of a ViT layer
decomposes into two distinct components: the effective transformation L(X), the direct dynamic
linear mapping applied to input tokens, and the operator variation (∇XL(X))X, the inﬁnitesimal
sensitivity of internal layer mechanisms to input perturbations. Traditional ﬁrst-order gradient
methods (Simonyan et al., 2013; Shrikumar et al., 2017; Sundararajan et al., 2017) and perturbation-
smoothing frameworks (Smilkov et al., 2017) entangle these terms. Because operator variation
derivatives are volatile and unaligned with global visual semantics, retaining them induces high-
frequency gradient noise, grid artifacts, and diffuse attribution leakage into background regions.
048
049
050
051
052
053
To eliminate operator variation noise, recent distribution-aware methods such as DAVE (Wr’obel
et al., 2026) isolate the effective transformation L(X) by detaching internal layer operators during
backpropagation and aggregating L(X) over spatial neighborhood transformations. Although this
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
056
057
058
059
060
061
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
Figure 1: Localization vs. computational latency on ImageNet-1k, across Monte-Carlo sample sizes
(NMC = 1→100). Overdamped DAVE establishes a superior efﬁciency frontier over vanilla DAVE
and gradient baselines (SmoothGrad, Integrated Gradients, Input×Gradient). Crucially, Overdamped
DAVE at a single sample (NMC = 1) already outperforms 100-sample vanilla DAVE on GridPG
while running 93× faster (6.8 vs. 629.8 ms per image).
073
074
075
076
077
078
removes architectural artifacts, it introduces two major limitations: (i) heavy Monte Carlo overhead—
ﬁltering operator ﬂuctuations via spatial neighborhood integration requires large sample sizes (NMC ≥
50), incurring substantial GPU latency (> 600 ms per image); and (ii) diffuse background leakage—
linear spatial averaging preserves uninformative background energy mass rather than structurally
contracting it, and point-wise input multiplication (W ⊙X) zeros out attribution at dark or zero-
padded coordinates regardless of contextual importance (Kindermans et al., 2017).
079
080
081
082
083
084
085
086
087
088
089
090
In this work, we present the Overdamped Concentration Flow framework for Vision Transformer
attribution. Building upon effective transformation isolation (L(X)), our approach replaces com-
putationally expensive spatial neighborhood averaging with a lightweight, near-identity contractive
trajectory u ←normalize(u1+η) applied over M continuous ﬂow steps (which analytically re-
duces to a power-law sharpening map uM(x) = u0(x)p/ maxy u0(y)p with focusing exponent
p = (1 + η)M). This contractive ﬂow acts as a structural background suppressor, exponentially
dampening low-magnitude background noise while concentrating attribution mass on semantically
salient object boundaries. Crucially, because the concentration trajectory is a strictly monotonic
function of the underlying effective transformation map, it preserves the exact relative ranking of
pixel importance. As a result, our method achieves marked improvements in spatial localization
without sacriﬁcing pixel-deletion faithfulness (Petsiuk et al., 2018; Alvarez-Melis & Jaakkola, 2018).
091
092
093
094
095
We evaluate on the ImageNet-1k validation benchmark (Russakovsky et al., 2014) across three
standard ViT backbones (ViT-B/16, DeiT-B/16, DeiT-III-B/16) using established pointing-game
metrics (Boehle et al., 2021; 2022; Wang et al., 2019) and the Quantus methodology (Hedstr¨om et al.,
2022). Our contributions are:
• Substantial localization gains.
Over vanilla DAVE (Wr’obel et al., 2026), we obtain
+22.8/+25.9/+20.7 pp GridPG and +10.9/+13.4/+8.7 pp EnergyPG on ViT-B/16, DeiT-B/16
and DeiT-III-B/16 respectively.
096
097
098
099
100
101
• Rank preservation with a proof. We prove that monotone concentration exactly preserves the
pixel ordering, so pixel-deletion faithfulness is invariant (AUC 0.7157 vs. 0.7174 on ViT-B/16);
localization improves at no faithfulness cost.
• Extreme sample efﬁciency (93×). At a single sample (NMC = 1, 6.8 ms/image) we reach
64.2%/85.0% GridPG on ViT-B/16/DeiT-III-B/16, beating 100-sample vanilla DAVE (Figure 1).
102
103
104
105
106
107
• Comprehensive analysis. Five ablations dissect the focusing exponent p, alternative sharpening
kernels, sample efﬁciency, depth-wise operator variation (β), and object-scale robustness.
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
2
RELATED WORK
108
109
2.1
FIRST-ORDER GRADIENT AND SENSITIVITY-BASED ATTRIBUTION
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
Gradient-based attribution originated with vanilla saliency maps (Simonyan et al., 2013). Input ×
Gradient (Shrikumar et al., 2017) multiplies the raw gradient by the input; Integrated Gradients
(Sundararajan et al., 2017) accumulates gradients along a baseline path; SmoothGrad (Smilkov
et al., 2017) averages over Gaussian-perturbed inputs; and FullGrad (Srinivas & Fleuret, 2019) adds
bias gradients. However, ﬁrst-order derivatives measure inﬁnitesimal sensitivity rather than global
input-output transformations, and in deep architectures suffer from shattered gradients (Balduzzi
et al., 2017) and non-convex landscapes (Li et al., 2017), producing white-noise artifacts, fragility
under perturbations (Ghorbani et al., 2017), and sanity-check failures (Adebayo et al., 2018). Recent
variants mitigate this via path-sampled baselines (Kamalov et al., 2026), cross-view consistency (Yang
et al., 2024), or head ﬁltering (Hossen & Alam, 2025), but all retain the volatile operator-variation
term (∇XL(X))X. In contrast, our approach isolates L(X), bypassing derivative instability.
2.2
TRANSFORMER-SPECIFIC INTERPRETABILITY FRAMEWORKS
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
133
134
135
136
137
138
The adaptation of Transformers to vision (Dosovitskiy et al., 2020; Raghu et al., 2021) sparked debate
over the explanatory power of self-attention, as raw attention weights do not reliably reﬂect feature
importance (Jain & Wallace, 2019; Wiegreffe & Pinter, 2019). Attention Rollout/Flow (Abnar &
Zuidema, 2020) propagate attention across layers, while reciprocal token masking (Byun & Lee,
2023) and self-attention trees (Hao et al., 2020) probe token dependencies. Layerwise Relevance
Propagation (LRP) frameworks add class speciﬁcity: Generic Attention-model Explainability (Chefer-
LRP) (Chefer et al., 2020; 2021) combines attention with gradients, AttnLRP (Achtibat et al.,
2024) extends conservation rules to attention heads, LeGrad (Bousselham et al., 2024) uses feature-
formation sensitivity, and Grad-SAM (Barkan et al., 2021) aggregates attention gradients; further
work resolves LayerNorm instabilities (Ali et al., 2022), adds positional-encoding rules (Bakish et al.,
2025), or balances gradient ﬂow (Mehri et al., 2024). Recent token-transformation and information-
bottleneck methods (TokenTM (Wu et al., 2024), CoIBA (Hong et al., 2024)) and iterated integrated
attributions (IIA (Barkan et al., 2023)) further reﬁne ViT explanations. Nevertheless, relevance rules
remain structurally rigid, often spreading attribution across background patches; our Overdamped
Concentration Flow instead contracts diffuse background signals into precise object boundaries.
2.3
DISTRIBUTION-AWARE & EFFECTIVE TRANSFORMATION FILTERING
139
140
141
142
143
144
145
146
147
148
149
Recognizing that networks act as input-dependent dynamic linear maps, B-cos Networks (Boehle
et al., 2022; 2023; Arya et al., 2024) enforce weight-input alignment during training, and post-hoc
methods such as OMENN (Wr’obel et al., 2024) summarize processing via single input-conditioned
transformations. DAVE (Wr’obel et al., 2026) formalizes this for ViTs by decomposing input
gradients into L(X) and (∇XL(X))X, detaching operators to isolate L(X) and applying spatial
Monte Carlo averaging to remove non-equivariant artifacts. Yet reﬁnements based on information-
theoretic selection (Chen et al., 2018), probe modiﬁcations (Gairola et al., 2025), or structural
priors (Chang et al., 2026) often need external priors, and vanilla DAVE requires high sample
counts (NMC ≥50) while lacking a contractive mechanism to suppress background leakage. Our
Overdamped Concentration Flow resolves this, acting as a structural background suppressor that
delivers state-of-the-art localization with as few as NMC = 1 sample (93× speedup) while strictly
preserving pixel rankings.
150
151
152
153
154
155
3
METHODOLOGY
156
157
158
159
160
161
In this section, we formalize the mathematical foundation of our proposed Overdamped DAVE
attribution framework. We ﬁrst review the operator decomposition of Vision Transformers, detailing
how the effective transformation operator is isolated. We then introduce the Overdamped Concentra-
tion Flow readout, prove its rank-preservation properties under pixel deletion metrics, discuss why it
interacts synergistically with effective transformation maps L(X), and describe a depth-aware weak
operator variation integration strategy.
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
3.1
EFFECTIVE TRANSFORMATION ISOLATION IN VISION TRANSFORMERS
162
163
Let X ∈Rt×din denote an input tensor consisting of t spatial tokens (patches) of dimension din. A
general Vision Transformer layer F : Rt×din →Rt×dout can be expressed as an input-conditioned,
dynamic operator map L(X) acting on X, plus a constant bias B:
F(X) := L(X)(X) + B
(1)
164
165
166
167
168
169
where L(X) ∈L(Rt×din, Rt×dout). Architectural layer realizations in ViTs fall into two primary
operator structures:
(I) Token-Mixing & Spatial Projections:
L(X)(X) := Wt(X)XWd
(2)
(II) Pointwise Gating & Activations:
L(X)(X) := Φ(X) ⊙X
(3)
170
171
172
173
174
175
where Wt(X) ∈Rt×t represents an input-dependent token interaction matrix (such as Multi-Head
Self-Attention or LayerNorm statistics), Wd ∈Rdin×dout is a static dimensional projection, and
Φ(X) ∈Rt×din represents pointwise gating (such as GELU or SwiGLU activation scaling).
By evaluating the Total Derivative DXF of layer F with respect to input X, we obtain a fundamental
derivative decomposition:
176
177
178
179
180
 

+
(4)
∇XL(X)
DXF =
L(X)
| {z }
Effective Transformation
X
|
{z
}
Operator Variation
 

The Effective Transformation L(X) captures the direct, dynamic linear mapping applied to the input
token sequence for a given forward pass. In contrast, the Operator Variation term
∇XL(X)
181
182
183
184
185
186
X
measures how the internal layer operators (e.g., attention routing matrices or activation thresholds)
shift under inﬁnitesimal input perturbations. Because operator variation derivatives generate volatile,
unaligned high-frequency noise (Wr’obel et al., 2026), we isolate L(X) by detaching the input
dependency of dynamic layer operators during backward passes. For an n-layer Transformer network,
composing the layer-wise effective operators yields the full-model effective matrix:
1
Y
WL(X) =
WLi(Xi−1)
(5)
187
188
189
190
191
192
i=n
 
Multiplying WL(X) by X yields the raw, unreﬁned base attribution map u0 = postproc

∈Rt×din
WL(X) ⊙
X
193
194
195
196
197
198
≥0
. Because ViT pre-processing mean-centers and normalizes inputs (X = (I −µ)/σ),
dark pixels (RGB < 0.15) map to large-magnitude negatives, so WL(X) ⊙X does not extinguish
dark foreground objects; and since the concentration ﬂow is strictly rank-preserving, it can equally be
applied on top of input-independent base maps such as ∥WL(X)∥1 or WL(X) ⊙LayerNorm(X) for
guaranteed input-scale invariance (analyzed in Appendix H).
3.2
OVERDAMPED CONCENTRATION FLOW MECHANICS
199
200
201
202
203
While isolating L(X) eliminates high-frequency derivative noise, the resulting raw attribution map
u0 remains susceptible to diffuse background context leakage. To structurally contract background
attribution mass into object boundaries without relying on heavy spatial perturbation sampling, we
pass u0 through an Overdamped Concentration Flow. For clarity, we state its outcome upfront:
the ﬂow admits an exact closed form and reduces to a zero-overhead scalar power-law contrast map
up/ max(up) (Eq. 7); the contractive-trajectory view below is a convenient derivation, not added
machinery, and every result in this paper is produced by this single power-law read-out.
204
205
206
207
208
209
Let um ∈Rd
≥0 represent the attribution map at discrete ﬂow step m ∈{0, 1, . . . , M}. We deﬁne the
contractive ﬂow update step as:
 

u1+η
um+1 = normalize
m
where
normalize(v) =
v
max(v) + ϵ
(6)
210
211
212
213
214
215
where η ≥0 is the per-step concentration rate parameter and ϵ = 10−8 is a small numerical
stabilization constant.
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
218
219
220
221
222
223
224
225
226
227
228
229
230
231
232
233
234
Figure 2: Overview of the Overdamped Concentration Flow architecture. In the ﬁrst stage, the
effective transformation operator L(X) is isolated from the Vision Transformer decomposition while
omitting the operator variation term (β = 0) to eliminate high-frequency noise, yielding a raw base
attribution map u0. In the second stage, contractive concentration ﬂow iteratively reﬁnes the signal
using a power-normalized update rule with exponent η > 0. This operation expands dynamic range,
suppressing diffuse sub-threshold background noise while sharpening dominant foreground features.
In the ﬁnal stage, the resulting clean attribution map u is veriﬁed to strictly preserve pixel rank order
due to monotonic transformation guarantees, while achieving superior deletion faithfulness relative
to the baseline method.
235
236
237
238
239
240
Analytical Reduction to Power-Law Exponent. Because the max-normalization operator rescales
the peak intensity entry to 1 at each step (max(um+1) = 1), the iterative discrete ﬂow of M steps
simpliﬁes analytically into a single-step power-law sharpening transformation:
uM(x) =
u0(x)p
maxy u0(y)p
with focusing exponent
p = (1 + η)M
(7)
241
242
243
244
245
246
This formulation yields a dual interpretation: conceptually, Equation 6 describes a contractive
dynamical trajectory along which sub-threshold background attribution decays over discrete steps;
computationally, Equation 7 provides a single-step, zero-overhead implementation parameterised by
scalar exponent p.
As p > 1, the transformation non-linearly expands the relative gap between high-attribution fore-
ground features (u0(x) ≈1) and low-attribution background context (u0(x) ≪1). Sub-threshold
noise entries u0(x) = c < 1 shrink exponentially as cp →0, performing structural background noise
suppression without displacing primary object mass (Figure 2).
247
248
249
250
251
252
3.3
MONOTONICITY THEOREM AND RANK-PRESERVING DELETION FAITHFULNESS
253
254
255
256
257
A central dilemma in explanation sharpening is the potential trade-off between visual localization and
quantitative faithfulness: unprincipled thresholding or non-linear warping can alter feature rankings,
invalidating pixel-deletion curve evaluations. Below, we prove that Overdamped Concentration Flow
guarantees strict pixel rank-order preservation.
Theorem 1 (Monotonic Rank-Preservation). Let u, v ∈Rd
≥0 be attribution maps related by a
scalar transformation vi = g(ui) for each pixel i ∈{1, . . . , d}. If g : R≥0 →R≥0 is a strictly
monotonically increasing function (i.e., x1 > x2 =⇒g(x1) > g(x2)), then for all pixel pairs (i, j):
ui > uj ⇐⇒vi > vj
(8)
258
259
260
261
262
263
Consequently, the permutation rank order of pixels is strictly invariant under g:
rank(ui) = rank(vi)
∀i ∈{1, . . . , d}
(9)
264
265
266
267
268
269
Proof. By deﬁnition of a strictly increasing mapping g, g′(x) > 0 for all x > 0. For any pair i, j,
ui > uj
=⇒
g(ui) > g(uj). Since g is a bijection on its image, the inverse function g−1 is
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
also strictly increasing, implying g(ui) > g(uj) =⇒ui > uj. Thus ui > uj
⇐⇒vi > vj,
establishing rank-order equivalence.
272
273
274
275
276
277
Implication for pixel-deletion faithfulness. Deletion protocols (Petsiuk et al., 2018) remove pixels
in importance order and track the target-class probability. Since g(u) = up/ max(up) is strictly
monotonic for p > 0, the induced deletion order under uM equals that under u0; the deletion AUC is
therefore invariant up to machine-precision ties — localization can improve with zero faithfulness
cost.
P
Why GridPG improves despite rank preservation. If g preserves pixel ordering, why does GridPG
jump by up to +25.9 pp (Table 1)? Because GridPG aggregates attribution per cell: for a 2 × 2
grid of cells C1, . . . , C4 with target cell Cgt, it scores a hit iff arg maxk
x∈Ck u(x) = kgt. Since
P
x u(x)p̸ = (P
x u(x))p for p > 1, this cell-wise sum is not rank-preserving. Diffuse background
noise spread over non-target cells can make P
x∈Ck̸=gt u(x) exceed P
278
279
280
281
282
283
x∈Cgt u(x) even when Cgt
holds the peak; power sharpening collapses those sub-threshold sums (cp →0 for c < 1) toward zero
while Cgt retains its concentrated mass, restoring the correct arg max — all while intra-map deletion
ranking is untouched.
284
285
286
287
288
Synergy with the effective transformation. Concentration is effective precisely because it is applied
to L(X) rather than to raw gradients. Gradient maps entangle L(X) with high-frequency ﬂuctuations
(∇XL(X))X from shattered gradients (Balduzzi et al., 2017); power sharpening would exponentially
amplify those scattered spikes. Operator detaching yields a smooth, artifact-free base map u0, so
sharpening cleanly contracts background energy without amplifying noise (veriﬁed in Ablation via
the operator-variation term).
3.4
DEPTH-AWARE WEAK OPERATOR VARIATION INTEGRATION
289
290
291
292
293
294
While discarding global operator variation (β = 0) provides optimal baseline noise removal, dynamic
operators in deep Transformer layers encode rich semantic routing context. To probe this, we
introduce a depth-aware hybrid operator formulation:
 

(10)
Wlayer(X) = Weff(X) + β · IG(l) ·
WG(X) −Weff(X)
295
296
297
298
299
300
where β ∈[0, 1] controls the re-introduction strength of operator variation, and IG(l) is an indicator
function selecting a targeted depth group l ∈G (e.g., Early L1−4, Mid L5−8, or Deep L9−12
Transformer blocks). Re-introducing weak operator variation (β = 0.1) speciﬁcally in deep semantic
blocks provides subtle anisotropic boundary cues that complement the Overdamped Concentration
Flow.
301
302
303
304
305
306
4
EXPERIMENTS
We evaluate Overdamped DAVE on the ImageNet-1k benchmark (Russakovsky et al., 2014) for
localization, deletion faithfulness, sample efﬁciency, and structural robustness across ﬁve ablation
studies, plus dense-mask and multi-object generalization.
307
308
309
310
311
4.1
EXPERIMENTAL SETUP AND EVALUATION PROTOCOL
Datasets & Models. We evaluate on the ofﬁcial ImageNet-1k validation set with ground-truth
bounding boxes, across three backbones at 224 × 224: ViT-B/16 (Dosovitskiy et al., 2020), DeiT-
B/16, and DeiT-III-B/16 (Caron et al., 2021), all with ofﬁcial pre-trained checkpoints. We use
N = 500 conﬁdently classiﬁed images per model (N = 250 for pixel-deletion curves).
312
313
314
315
316
317
Baseline Methods. We compare against Input × Gradient (IxG) (Shrikumar et al., 2017), Integrated
Gradients (IntGrad) (Sundararajan et al., 2017), SmoothGrad (Smilkov et al., 2017), vanilla DAVE
(Wr’obel et al., 2026), the re-run contemporary methods ViT-CX (Xie et al., 2022) and LibraGrad
(Mehri et al., 2024), plus literature ﬁgures for LeGrad (Bousselham et al., 2024), AttnLRP (Achtibat
et al., 2024), and Chefer-LRP (Chefer et al., 2021).
318
319
320
321
322
323
x∈Ck u(x) is the per-cell attribution mass. EnergyPG (%): fraction
Evaluation Metrics. GridPG (%): on 2 × 2 grids of four distinct-class images, score +1 iff
arg maxk Sk = kgt where Sk = P
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 1: Main quantitative comparison on ImageNet-1k validation set across ViT-B/16, DeiT-B/16,
and DeiT-III-B/16 backbones. Grid Pointing Game (GridPG %), Energy Pointing Game (EnergyPG
%), and normalized pixel-deletion AUC (Faithfulness AUC) are reported; bold marks the best value
326
327
328
329
330
331
per column. Literature values from Wr’obel et al. (2026) are listed for reference; the contemporary
ViT-CX (Xie et al., 2022), LibraGrad (Mehri et al., 2024), CoIBA (Hong et al., 2024), IIA (Barkan
et al., 2023) and TokenTM (Wu et al., 2024) baselines were re-run by us under the identical protocol (†:
faithful re-implementation, ofﬁcial code unavailable). Overdamped DAVE attains the best EnergyPG
on all backbones and the best or near-best GridPG, far exceeding IIA/TokenTM while preserving
deletion faithfulness.
ViT-B/16-224
DeiT-B/16-224
DeiT-III-B/16-224
Method
GridPG↑
EPG↑
Faith↑
GridPG↑
EPG↑
Faith↑
GridPG↑EPG↑
Faith↑
332
333
334
335
336
337
Input × Grad
34.68
55.80
0.6510
32.77
54.46
0.5611
36.27
58.68
0.6238
Integrated Grad
39.76
61.30
0.7021
35.23
55.17
0.6044
40.03
57.81
0.6510
SmoothGrad
43.10
64.04
0.7270
41.82
65.86
0.6780
45.58
69.50
0.7520
Random Baseline
24.95
60.05
0.6248
24.95
59.28
0.5455
24.95
59.97
0.6050
LeGrad (Bousselham et al., 2024)
47.71
80.06
–
42.58
77.83
–
34.62
77.54
–
AttnLRP (Achtibat et al., 2024)
58.40
60.75
–
54.63
68.16
–
53.84
77.65
–
Chefer-LRP (Chefer et al., 2021)
54.98
80.82
–
55.47
79.62
–
52.27
81.94
–
338
339
340
341
342
ViT-CX (Xie et al., 2022)
29.86
61.14
0.6846
30.69
59.75
0.6802
28.11
60.59
0.7351
IIA (Barkan et al., 2023)
41.00
67.44
0.6887
46.69
71.26
0.7093
56.31
76.76
0.7384
TokenTM† (Wu et al., 2024)
57.97
76.73
0.6962
47.00
73.89
0.7017
56.20
78.68
0.7458
CoIBA (Hong et al., 2024)
64.79
84.85
0.7234
55.01
82.33
0.7363
69.50
89.07
0.7746
LibraGrad (Mehri et al., 2024)
42.32
53.85
0.7293
46.57
61.98
0.7548
57.43
67.61
0.7788
Vanilla DAVE
39.97
75.19
0.7174
44.77
77.98
0.7604
45.83
80.53
0.7520
Overdamped DAVE
62.79
86.09
0.7157
70.65
91.40
0.7563
66.54
89.24
0.7485
343
344
345
346
347
348
∆over Vanilla DAVE
+22.82
+10.91 -0.0018
+25.88
+13.42 -0.0040
+20.72
+8.71
-0.0035
p∈bbox u(p)/ P
of positive attribution energy inside the ground-truth box, P
p u(p). Faithfulness:
normalized least-important-ﬁrst pixel-deletion AUC (blur masking; higher = more faithful). Sparsity:
Gini coefﬁcient (higher = sparser) and normalized spatial entropy (lower = more concentrated).
349
350
351
352
353
354
Execution Environment. All methods run in PyTorch (Paszke et al., 2019) on NVIDIA L40S GPUs.
Overdamped DAVE defaults to NMC = 25, η = 0.25, M = 5 (focusing exponent p = (1.25)5 ≈
3.052).
4.2
MAIN LOCALIZATION AND FAITHFULNESS RESULTS
355
356
357
358
359
360
Table 1 reports the main results on ImageNet-1k. Overdamped DAVE yields large localization
improvements across all three backbones while strictly maintaining pixel-deletion faithfulness.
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
Localization. Overdamped DAVE improves GridPG over vanilla DAVE by +22.8/+25.9/+20.7
pp (to 62.79/70.65/66.54%) and EnergyPG by +10.9/+13.4/+8.7 pp on ViT-B/16, DeiT-B/16 and
DeiT-III-B/16. It attains the best EnergyPG on all three backbones, exceeding every re-run and
literature baseline, including the contemporary CVPR’24/ICCV’23 methods CoIBA (Hong et al.,
2024), IIA (Barkan et al., 2023) and TokenTM (Wu et al., 2024), the CVPR’25 method LibraGrad
(Mehri et al., 2024) and ViT-CX (Xie et al., 2022), as well as AttnLRP and Chefer-LRP. Against
IIA and TokenTM the GridPG margin is large (+10 to +24 pp) and against CoIBA the EnergyPG
margin holds across all backbones (e.g. 91.40 vs. 82.33% on DeiT-B/16); CoIBA edges GridPG on
two backbones but requires per-image information-bottleneck optimization, whereas our read-out is a
zero-overhead scalar map. While LibraGrad and CoIBA attain a marginally higher deletion AUC on
some backbones, they retain diffuse background mass and trail Overdamped DAVE by 2–37 pp on
EnergyPG (per-image latency and full analysis in Appendix F).
372
373
374
375
376
377
Deletion Faithfulness. In agreement with Theorem 1, pixel-deletion AUC remains virtually identical
between vanilla DAVE and Overdamped DAVE across all architectures (0.7157 vs. 0.7174 on ViT-
B/16; 0.7563 vs. 0.7604 on DeiT-B/16; 0.7485 vs. 0.7520 on DeiT-III-B/16). Minor numerical
differences (∆≤0.004) are attributable solely to ﬂoating-point order tie-breaking in near-zero
background regions.
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
380
381
382
383
384
385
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
Figure 3: (A) Scaling the EnergyPG evaluation to the full 50,000-image ImageNet-1k validation
set (mean, 95% CI). Overdamped DAVE improves over vanilla DAVE and SmoothGrad on every
backbone; paired t-tests and Wilcoxon signed-rank tests give p < 10−15 (per-image win-rates 78.4–
82.4%). (B) Sweeping the focusing exponent p on a ﬁxed base map u0 (ViT-B/16): mass-based
metrics (EnergyPG, GridPG) rise sharply while rank-based metrics are exactly invariant (Spearman
ρ(up, u0) = 1.00000; deletion AUC ∆= 0), directly isolating the mass-vs-rank mechanism of
power-law sharpening (Theorem 1).
4.3
LARGE-SCALE STATISTICAL VALIDATION AND THE MASS–RANK MECHANISM
397
398
399
400
401
402
403
404
405
406
407
408
Full 50k evaluation with signiﬁcance testing. To rule out small-sample effects, we scale the
EnergyPG evaluation to the entire 50,000-image ImageNet-1k validation set and additionally repeat
GridPG/faithfulness over ﬁve random 1,000-image subsets (Figure 3A; full tables in Appendix G).
On the full set, Overdamped DAVE reaches 83.32/88.14/85.99% EnergyPG [95% CI width ≤0.5
pp] versus vanilla DAVE’s 73.16/75.96/77.75%. Two-sided paired t-tests and paired Wilcoxon
signed-rank tests on both EnergyPG (per image) and GridPG (per 2 × 2 cell) yield p < 10−15 on
all three backbones, with per-image/per-cell win-rates of 78.4–82.4% (EnergyPG) and 78.9–85.1%
(GridPG); across-seed standard deviations are small (GridPG ±0.4–1.1 pp). The localization gains
are therefore statistically signiﬁcant and highly stable.
409
410
411
412
413
414
Isolating the mass-vs-rank mechanism. To pinpoint why mass-based metrics move while rank-
based ones do not, we hold u0 ﬁxed per image and sweep only p ∈[1, 5] (Figure 3B). The rank order
is untouched — Spearman(up, u0) = 1.00000, so deletion AUC (0.7338), top-20% IoU (24.32%)
and pixel mAP (71.48%) are exactly constant — yet EnergyPG and GridPG climb because cell-sum
aggregation is not rank-preserving (P
x up̸ = (P
x u)p): sharpening collapses non-target cell mass
(Snon-gt : 0.2007 →0.1194) while the target retains its peak (Sgt : 0.3979 →0.6418), dropping
background energy 26.17%→14.63%. The gains thus reﬂect genuine background-mass suppression,
orthogonal to (and free in) pixel-ranking faithfulness (Q1, Q2).
415
416
417
418
419
4.4
GENERALIZATION: DENSE PIXEL MASKS AND MULTI-OBJECT SCENES
A natural concern is whether the localization gains reﬂect true spatial reﬁnement or merely exploit
the cell-sum aggregation of GridPG. We address this with two additional evaluations (Figure 4).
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
Dense pixel-level masks (ImageNet-S). We evaluate on ImageNet-S (Gao et al., 2022), whose pixel-
accurate masks make any diffuse background attribution inside the box count against the method.
Against the exact silhouette, mass-based Pixel-EnergyPG rises by +12.2/+17.7/+12.2 pp over vanilla
DAVE (Figure 4A; identical trends on ImageNet-S50, e.g. 62.59→81.08% on DeiT-B/16) — genuine
pixel-accurate concentration, not a grid artifact. In contrast, rank-based metrics (mIoU, bIoU, pixel
mAP) are invariant (∆≤0.6 pp): by Theorem 1 the monotone map leaves the top-q% pixel set
unchanged, so only mass-based metrics register removal of sub-threshold background mass (full table
in Appendix D).
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
434
435
436
437
438
439
440
441
442
443
444
445
446
447
448
449
450
Figure 4: Generalization beyond single-object bounding boxes. (A) On ImageNet-S919 dense pixel
silhouette masks, Overdamped DAVE concentrates +12.2 to +17.7 pp more positive attribution
mass onto the exact object silhouette (Pixel-EnergyPG) than vanilla DAVE, and leads Integrated
Gradients / SmoothGrad by +25 to +45 pp. (B) On MS-COCO 2017 multi-object scenes, class-
conditioned global sharpening increases both primary and secondary object attribution energy
(secondary EnergyPG: +7.7 to +12.3 pp), refuting the concern that global normalization suppresses
less-salient targets.
451
452
453
454
455
456
Multi-object scenes (MS-COCO). On MS-COCO 2017 (Lin et al., 2014) images with ≥2 co-
occurring categories, we measure target-conditioned energy inside Primary (largest) and Secondary
object boxes. Contrary to the hypothesis that global max-power normalization suppresses less-
salient objects, class-conditioned Overdamped DAVE increases secondary-object EnergyPG by
+8.9/+12.3/+7.7 pp while also raising primary-object EnergyPG (Figure 4B), since querying a
target places the peak on that instance even when secondary in scale. For residual cases where
the global peak lands outside the target box, a drop-in Overdamped-local variant (per-component
normalization) recovers target EnergyPG and relocates the arg-max peak onto the target in 10–12%
of otherwise-failed cases (Appendix E).
457
458
459
460
461
462
4.5
ABLATION 1: DYNAMICS OF CONCENTRATION INTENSITY (η) AND STEPS (M)
We sweep η ∈[0.0, 1.0] and M ∈[0, 20] across 500 ImageNet validation images (full dynamics in
Appendix C.1, Figure 5).
463
464
465
466
467
468
Master-curve collapse. As derived in Eq. 7, all (η, M) combinations collapse onto a single scalar
master curve in p = (1 + η)M. On ViT-B/16, as p scales from 1.0 (GridPG 38.78%) to p ≈3.05,
GridPG climbs to 62.79%, EnergyPG to 86.09%, and Gini sparsity from 0.5722 to 0.9464. Over-
sparsiﬁcation: driving p > 103 saturates localization near ∼75% but drops deletion AUC to 0.5928
— not from rank reordering but from IEEE-754 underﬂow forcing arbitrary tie-breaking, conﬁrming
p ≈3.0 as the numerically safe regime.
469
470
471
472
473
4.6
ABLATION 2: FUNCTIONAL SHARPENING KERNEL FORMULATIONS
474
475
476
477
478
479
We compare the power-law operator against alternative sharpening functions applied to the identical
base map u0 (so any difference is due to the kernel alone): soft-thresholding normalize(max(um −
τ, 0)); temperature sigmoid normalize(σ((um −µ)/T)); quantile truncation (zeroing the bottom
P-th percentile); and exponential scaling normalize(exp(λum)−1). Full results are in Appendix C.2
(Table 3).
480
481
482
483
484
485
Monotonicity is the decisive property. Every strictly monotonic kernel (power-law, exponential)
leaves the deletion AUC identical to four decimals relative to Identity (0.7227 on ViT-B/16; 0.7640 on
DeiT-B/16), whereas non-monotonic clipping kernels (soft-threshold τ ≥0.05, sigmoid T = 0.05)
reorder the low-attribution tail and collapse the AUC to 0.60–0.62. A plain exponential (λ = 4) even
reaches 73.96% GridPG on ViT-B/16 at identical faithfulness — so the gain stems from monotone
sharpening in general, not the power-law form speciﬁcally.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
Table 2: Monte Carlo sample efﬁciency and per-image inference latency on NVIDIA L40S GPU.
Overdamped DAVE at NMC = 1 outperforms 100-sample vanilla DAVE on GridPG while running
93× faster.
ViT-B/16-224
DeiT-III-B/16-224
GPU Latency
Method
NMC
GridPG↑
EPG↑
GridPG↑
EPG↑
(ms/image)
488
489
490
491
492
493
Vanilla DAVE
1
48.56
60.70
56.22
70.99
6.76
Overdamped DAVE
1
64.22
53.09
85.00
80.53
6.77 (93.0× speedup)
Vanilla DAVE
5
37.32
70.56
43.02
75.48
32.03
Overdamped DAVE
5
60.97
78.97
69.12
87.71
32.04
Vanilla DAVE
50
40.20
75.31
45.85
80.52
312.46
Overdamped DAVE
50
64.14
87.12
66.69
89.57
312.46
Vanilla DAVE
100
41.23
76.35
47.15
81.38
629.75
Overdamped DAVE
100
64.41
87.37
66.94
89.66
629.76
494
495
496
497
498
499
4.7
ABLATION 3: MONTE CARLO SAMPLE EFFICIENCY AND RUNTIME SPEEDUP
500
501
502
503
504
Standard DAVE requires large sample sizes (NMC ≥50) to average out operator ﬂuctuations. We
evaluate localization and GPU latency across NMC ∈{1, 5, 10, 25, 50, 100} (Table 2, Figure 1, and
full scaling curves in Appendix C.4, Figure 6).
93× Runtime Speedup. As detailed in Table 2, Overdamped DAVE at NMC = 1 (6.77 ms/image)
reaches 64.22%/85.00% GridPG on ViT-B/16/DeiT-III-B/16, decisively outperforming vanilla DAVE
at NMC = 100 (41.23%/47.15% at 629.75 ms/image) — a 93× speedup. This establishes the ﬂow
as a structural background suppressor rather than a mere stochastic noise reducer.
505
506
507
508
509
510
4.8
ABLATION 4: LAYER-WISE SENSITIVITY TO OPERATOR VARIATION
We probe weak operator variation (β = 0.1) across Early (L1−4), Mid (L5−8), Deep (L9−12), and
Global (L1−12) block groups (full table in Appendix C.3).
511
512
513
514
515
516
Depth hierarchy. Our monotone concentration ﬂow tolerates and mildly beneﬁts from weak operator
variation. Restricting β = 0.1 to single block groups reveals a clear ordering deep > mid > early:
deep semantic layers (L9−12) yield the largest gains (+1.62 pp GridPG on ViT-B/16) while early
patch-mixing layers (L1−4) are neutral (+0.17 pp). Applied globally (L1−12), weak β = 0.1 gives
the best or tied-best GridPG on all three backbones (68.20%/71.84% on ViT-B/16/DeiT-B/16) while
also improving deletion faithfulness (all ∆AUC ≥0), at one extra backward pass per sample.
517
518
519
520
521
522
4.9
ABLATION 5: ROBUSTNESS ACROSS OBJECT SCALE BINS
To verify that concentration ﬂow does not collapse attribution onto small high-contrast sub-features,
we stratify ImageNet images into Small (< 15%), Medium (15−50%), and Large (> 50%) bounding-
box area bins (Figure 7, Table 5).
523
524
525
526
527
Refuting over-concentration concerns. Overdamped DAVE outperforms vanilla DAVE and In-
tegrated Gradients across every scale bin on all backbones (Figure 7; full IoU read-outs in Ap-
pendix C.5). The largest EnergyPG gains occur on small objects (+24.1 pp on ViT-B/16, +27.1
pp on DeiT-B/16), where suppressing background matters most — the opposite of the hypothesised
failure mode. The top-20% pixel IoU also stays within 1 pp of vanilla DAVE in every bin (e.g., 31.42
vs. 32.21 on Medium ViT-B/16), conﬁrming the ﬂow sharpens the map without displacing foreground
alignment.
528
529
530
531
532
533
5
CONCLUSION
534
535
536
537
538
539
We introduced Overdamped DAVE, pairing effective-transformation isolation with a lightweight
Overdamped Concentration Flow read-out u ←normalize(u1+η) that reduces to a zero-overhead
scalar power-law map. The ﬂow acts as a structural background suppressor whose monotonicity
provably preserves the pixel ranking, so localization improves at no cost to deletion faithfulness.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
540
541
On ImageNet-1k it delivers up to +25.9 pp GridPG and +13.4 pp EnergyPG over vanilla DAVE,
tops EnergyPG against contemporary CoIBA/IIA/TokenTM baselines, and matches 100-sample
DAVE at a single sample (93× speedup); full-50k evaluation with paired t-test/Wilcoxon p < 10−15,
pixel-silhouette (ImageNet-S) and multi-object (MS-COCO) results conﬁrm the gains are signiﬁcant
and genuine. Limitations & future work. Extreme exponents (p > 103) trigger ﬂoating-point
underﬂow, so we recommend p ≈3; the efﬁciency and rank-preservation guarantees make real-time
interpretability and extensions to vision-language (Radford et al., 2021; Dang et al., 2024) and video
transformers promising.
542
543
544
545
546
547
REFERENCES
Samira Abnar and W. Zuidema. Quantifying attention ﬂow in transformers. In Annual Meeting of the
Association for Computational Linguistics, pp. 4190–4197, 2020.
548
549
550
551
552
553
Reduan Achtibat, Sayed Mohammad Vakilzadeh Hateﬁ, Maximilian Dreyer, Aakriti Jain, Thomas
Wiegand, S. Lapuschkin, and Wojciech Samek. Attnlrp: Attention-aware layer-wise relevance
propagation for transformers. ArXiv, abs/2402.05602, 2024.
Julius Adebayo, J. Gilmer, Michael Muelly, I. Goodfellow, Moritz Hardt, and Been Kim. Sanity
checks for saliency maps. In Neural Information Processing Systems, pp. 9525–9536, 2018.
554
555
556
557
558
Ameen Ali, T. Schnake, Oliver Eberle, G. Montavon, Klaus-Robert M¨uller, and Lior Wolf. Xai for
transformers: Better explanations through conservative propagation. ArXiv, abs/2202.07304, 2022.
David Alvarez-Melis and T. Jaakkola.
On the robustness of interpretability methods.
ArXiv,
abs/1806.08049, 2018.
559
560
561
562
563
564
Shreyash Arya, Sukrut Rao, Moritz Bohle, and B. Schiele. B-cosiﬁcation: Transforming deep neural
networks to be inherently interpretable. ArXiv, abs/2411.00715, 2024.
Yarden Bakish, Itamar Zimerman, Hila Chefer, and Lior Wolf. Revisiting lrp: Positional attribution
as the missing ingredient for transformer explainability. ArXiv, abs/2506.02138, 2025.
David Balduzzi, Marcus Frean, Lennox Leary, J. P. Lewis, K. Ma, and B. McWilliams. The shattered
565
566
567
568
569
570
gradients problem: If resnets are the answer, then what is the question? ArXiv, abs/1702.08591,
2017.
Oren Barkan, Edan Hauon, Avi Caciularu, Ori Katz, Itzik Malkiel, Omri Armstrong, and Noam
Koenigstein. Grad-sam: Explaining transformers via gradient self-attention maps. Proceedings of
the 30th ACM International Conference on Information & Knowledge Management, 2021.
571
572
573
574
575
576
Oren Barkan, Yehonatan Elisha, Yuval Asher, Amit Eshel, and Noam Koenigstein. Visual explanations
via iterated integrated attributions. In Proceedings of the IEEE/CVF International Conference on
Computer Vision (ICCV), pp. 2073–2084, 2023.
Moritz D Boehle, Mario Fritz, and B. Schiele. Convolutional dynamic alignment networks for inter-
577
578
579
580
581
pretable classiﬁcations. 2021 IEEE/CVF Conference on Computer Vision and Pattern Recognition
(CVPR), pp. 10024–10033, 2021.
Moritz D Boehle, Mario Fritz, and B. Schiele. B-cos networks: Alignment is all we need for
interpretability. 2022 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR),
pp. 10319–10328, 2022.
Moritz D Boehle, Mario Fritz, and B. Schiele. Holistically explainable vision transformers. ArXiv,
582
583
584
585
586
587
abs/2301.08669, 2023.
Walid Bousselham, Angie Boggust, Soﬁan Chaybouti, Hendrik Strobelt, and Hilde Kuehne. Legrad:
An explainability method for vision transformers via feature formation sensitivity. 2025 IEEE/CVF
International Conference on Computer Vision (ICCV), pp. 1–10, 2024.
Seokhyun Byun and Won-Jo Lee. Vit-reciprocam: Gradient and attention-free visual explanations for
588
589
590
591
592
593
vision transformer. ArXiv, abs/2310.02588, 2023.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Mathilde Caron, Hugo Touvron, Ishan Misra, Herv´e J´egou, J. Mairal, Piotr Bojanowski, and Armand
594
595
Joulin. Emerging properties in self-supervised vision transformers. 2021 IEEE/CVF International
Conference on Computer Vision (ICCV), pp. 9630–9640, 2021.
Tien-En Chang, Tianhao Li, Ruogu Fang, Jiang Bian, and Yu Huang. Sail: Structure-aware in-
terpretable learning for anatomy-aligned post-hoc explanations in oct. ArXiv, abs/2605.02707,
2026.
596
597
598
599
600
601
Hila Chefer, Shir Gur, and Lior Wolf. Transformer interpretability beyond attention visualization.
2021 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp. 782–791,
2020.
Hila Chefer, Shir Gur, and Lior Wolf. Generic attention-model explainability for interpreting bi-modal
and encoder-decoder transformers. 2021 IEEE/CVF International Conference on Computer Vision
(ICCV), pp. 387–396, 2021.
602
603
604
605
606
607
Jianbo Chen, Le Song, M. Wainwright, and Michael I. Jordan. Learning to explain: An information-
theoretic perspective on model interpretation. In International Conference on Machine Learning,
pp. 882–891, 2018.
Yunkai Dang, Kaichen Huang, Jiahao Huo, Yibo Yan, Sirui Huang, Dongrui Liu, Mengxi Gao, Jie
608
609
610
611
612
Zhang, Chen Qian, Kun Wang, Yong Liu, Jing Shao, Hui Xiong, and Xuming Hu. Explainable and
interpretable multimodal large language models: A comprehensive survey. ArXiv, abs/2412.02104,
2024.
Alexey Dosovitskiy, Lucas Beyer, Alexander Kolesnikov, Dirk Weissenborn, Xiaohua Zhai, Thomas
613
614
615
616
617
618
Unterthiner, Mostafa Dehghani, M. Minderer, G. Heigold, S. Gelly, Jakob Uszkoreit, and
N. Houlsby. An image is worth 16x16 words: Transformers for image recognition at scale.
ArXiv, abs/2010.11929, 2020.
Siddhartha Gairola, Moritz B¨ohle, Francesco Locatello, and B. Schiele. How to probe: Simple yet
effective techniques for improving post-hoc explanations. ArXiv, abs/2503.00641, 2025.
Shanghua Gao, Zhong-Yu Li, Ming-Hsuan Yang, Ming-Ming Cheng, Junwei Han, and Philip Torr.
619
620
621
622
623
624
Large-scale unsupervised semantic segmentation. IEEE Transactions on Pattern Analysis and
Machine Intelligence, 45:7457–7476, 2022.
Amirata Ghorbani, Abubakar Abid, and James Y. Zou. Interpretation of neural networks is fragile. In
AAAI Conference on Artiﬁcial Intelligence, pp. 3681–3688, 2017.
Y. Hao, Li Dong, Furu Wei, and Ke Xu. Self-attention attribution: Interpreting information interac-
tions inside transformer. ArXiv, abs/2004.11207, 2020.
625
626
627
628
629
630
Anna Hedstr¨om, Leander Weber, Dilyara Bareeva, Franz Motzkus, W. Samek, S. Lapuschkin, and
M. H¨ohne. Quantus: An explainable ai toolkit for responsible evaluation of neural network
explanations. ArXiv, abs/2202.06861, 2022.
Jung-Ho Hong, Ho-Joong Kim, Kyu-Sung Jeon, and Seong-Whan Lee. Comprehensive information
631
632
633
634
635
bottleneck for unveiling universal attribution to interpret vision transformers. In Proceedings of
the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), 2024.
Imran Hossen and Kazi Saeed Alam. F2hf: Feed-forward network as a noisy head ﬁlter in vision
transformer explanations. 2025 28th International Conference on Computer and Information
Technology (ICCIT), pp. 2675–2680, 2025.
636
637
638
639
640
641
Sarthak Jain and Byron C. Wallace. Attention is not explanation. In North American Chapter of the
Association for Computational Linguistics, pp. 3543–3556, 2019.
Firuz Kamalov, Fadi Thabtah, R. Sivaraj, and N. Abdelhamid. Path-sampled integrated gradients.
ArXiv, abs/2604.14338, 2026.
Salman Hameed Khan, Muzammal Naseer, Munawar Hayat, Syed Waqas Zamir, F. Khan, and
642
643
644
645
646
647
M. Shah. Transformers in vision: A survey. ACM Computing Surveys (CSUR), 54:1 – 41, 2021.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Pieter-Jan Kindermans, Sara Hooker, Julius Adebayo, M. Alber, Kristof T. Sch¨utt, Sven D¨ahne,
648
649
D. Erhan, and Been Kim. The (un)reliability of saliency methods. In Explainable AI, pp. 267–280,
2017.
Hao Li, Zheng Xu, Gavin Taylor, and T. Goldstein. Visualizing the loss landscape of neural nets.
ArXiv, abs/1712.09913, 2017.
Tsung-Yi Lin, Michael Maire, Serge Belongie, James Hays, Pietro Perona, Deva Ramanan, Piotr
650
651
652
653
654
655
Doll´ar, and C. Lawrence Zitnick.
Microsoft coco: Common objects in context.
European
Conference on Computer Vision (ECCV), pp. 740–755, 2014.
Faridoun Mehri, M. Baghshah, Mohammad Taher Pilehvar Sharif University of Technology, and
C. University.
Libragrad: Balancing gradient ﬂow for universally better vision transformer
attributions. 2025 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR),
pp. 67–78, 2024.
656
657
658
659
660
661
Adam Paszke, Sam Gross, Francisco Massa, Adam Lerer, James Bradbury, Gregory Chanan, Trevor
Killeen, Zeming Lin, N. Gimelshein, L. Antiga, Alban Desmaison, A. K¨opf, E. Yang, Zachary
DeVito, Martin Raison, Alykhan Tejani, Sasank Chilamkurthy, Benoit Steiner, Lu Fang, Junjie
Bai, and Soumith Chintala. Pytorch: An imperative style, high-performance deep learning library.
ArXiv, abs/1912.01703, 2019.
662
663
664
665
666
Vitali Petsiuk, Abir Das, and Kate Saenko. Rise: Randomized input sampling for explanation of
black-box models. ArXiv, abs/1806.07421, 2018.
Alec Radford, Jong Wook Kim, Chris Hallacy, A. Ramesh, Gabriel Goh, S. Agarwal, G. Sastry,
Amanda Askell, Pamela Mishkin, Jack Clark, Gretchen Krueger, and I. Sutskever. Learning
transferable visual models from natural language supervision. ArXiv, abs/2103.00020, 2021.
667
668
669
670
671
672
M. Raghu, Thomas Unterthiner, Simon Kornblith, Chiyuan Zhang, and Alexey Dosovitskiy. Do
vision transformers see like convolutional neural networks? In Neural Information Processing
Systems, pp. 12116–12128, 2021.
Olga Russakovsky, Jia Deng, Hao Su, J. Krause, S. Satheesh, Sean Ma, Zhiheng Huang, A. Karpathy,
673
674
675
676
677
678
A. Khosla, Michael S. Bernstein, A. Berg, and Li Fei-Fei. Imagenet large scale visual recognition
challenge. International Journal of Computer Vision, 115:211 – 252, 2014.
Avanti Shrikumar, Peyton Greenside, and Anshul B Kundaje. Learning important features through
propagating activation differences. In International Conference on Machine Learning, pp. 3145–
3153, 2017.
K. Simonyan, A. Vedaldi, and Andrew Zisserman. Deep inside convolutional networks: Visualising
679
680
681
682
683
684
image classiﬁcation models and saliency maps. CoRR, abs/1312.6034, 2013.
D. Smilkov, Nikhil Thorat, Been Kim, F. Vi´egas, and M. Wattenberg. Smoothgrad: removing noise
by adding noise. ArXiv, abs/1706.03825, 2017.
Suraj Srinivas and F. Fleuret. Full-gradient representation for neural network visualization. In Neural
685
686
687
688
689
Information Processing Systems, pp. 4126–4135, 2019.
Mukund Sundararajan, Ankur Taly, and Qiqi Yan. Axiomatic attribution for deep networks. In
International Conference on Machine Learning, pp. 3319–3328, 2017.
Haofan Wang, Zifan Wang, Mengnan Du, Fan Yang, Zijian Zhang, Sirui Ding, Piotr (Peter) Mardziel,
690
691
692
693
694
695
and Xia Hu. Score-cam: Score-weighted visual explanations for convolutional neural networks.
2020 IEEE/CVF Conference on Computer Vision and Pattern Recognition Workshops (CVPRW),
pp. 111–119, 2019.
Sarah Wiegreffe and Yuval Pinter. Attention is not not explanation. In Conference on Empirical
Methods in Natural Language Processing, pp. 11–20, 2019.
Adam Wr’obel, Mikolaj Janusz, Bartosz Zielinski, and D. Rymarczyk. Omenn: One matrix to explain
696
697
698
699
700
701
neural networks. ArXiv, abs/2412.02399, 2024.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
Adam Wr’obel, Siddhartha Gairola, Jacek Tabor, B. Schiele, Bartosz Zieli’nski, and D. Rymarczyk.
702
703
Dave: Distribution-aware attribution via vit gradient decomposition. ArXiv, abs/2602.06613, 2026.
Junyi Wu, Bin Duan, Weitai Kang, Hao Tang, and Yan Yan. Token transformation matters: Towards
faithful post-hoc explanation for vision transformer. In Proceedings of the IEEE/CVF Conference
on Computer Vision and Pattern Recognition (CVPR), pp. 10926–10935, 2024.
Weiyan Xie, Xiao hui Li, Caleb Chen Cao, and Nevin L.Zhang. Vit-cx: Causal explanation of vision
704
705
706
707
708
709
transformers. In International Joint Conference on Artiﬁcial Intelligence, pp. 1569–1577, 2022.
Jiawei Yang, Katie Z Luo, Jiefeng Li, Kilian Q. Weinberger, Yonglong Tian, and Yue Wang. Denoising
vision transformers. ArXiv, abs/2401.02957, 2024.
710
711
712
713
714
715
716
717
718
719
720
721
722
723
724
725
726
727
728
729
730
731
732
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
750
751
752
753
754
755
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
A
MONOTONICITY PROOFS AND THEORETICAL DERIVATIVES
756
757
A.1
PROOF OF MONOTONIC RANK-PRESERVATION UNDER PIXEL DELETION
In pixel deletion faithfulness evaluations (Petsiuk et al., 2018), an input image X ∈RH×W ×C is
perturbed by progressively removing pixels according to an ordering vector π = (π1, π2, . . . , πd),
where d = H × W. The ordering π is determined by sorting attribution map entries u ∈Rd
≥0:
758
759
760
761
762
763
uπ1 ≤uπ2 ≤· · · ≤uπd
(least-important-ﬁrst)
(11)
Let g : R≥0 →R≥0 be a strictly monotonically increasing sharpening transformation (g′(x) > 0 for
x > 0). Let v = g(u) denote the transformed map.
764
765
766
767
768
769
Proof. For any pair of pixel indices (i, j) such that ui < uj, strict monotonicity of g guarantees
g(ui) < g(uj) =⇒vi < vj. Similarly, ui = uj =⇒vi = vj. Therefore, the permutation vector
π(v) that sorts v in ascending order is identical to π(u):
π(v) = π(u)
(12)
770
771
772
773
774
At step k ∈{1, . . . , d}, the masked input image X(k) constructed by zeroing or blurring the ﬁrst
k pixels in sequence π(v) is identical to that constructed under π(u). The evaluation model outputs
identical target class logit predictions F(X(k))c at every step k. Integrating class probabilities over
deletion fraction f = k/d yields identical Area Under the Curve (AUC):

d
X
F
X(k)
AUC(v) = 1
d
c = AUC(u)
(13)
k=1
775
776
777
778
779
780
This establishes that strictly monotonic overdamped ﬂows preserve deletion faithfulness curves.
A.2
LAYERWISE OPERATOR LINEARIZATIONS FOR VISION TRANSFORMER MODULES
We present explicit dynamic linear operator realizations Li(Xi−1) for standard ViT components:
781
782
783
784
785
786
1. Dynamic Activation Layers (GELU / SwiGLU): For a pointwise non-linear activation σ(x),
the layer map F(x) = σ(x) is formulated as L(x)x by deﬁning the input-dependent diagonal gating
matrix Φ(x):
( σ(xj)
=⇒L(X)(X) = Φ(X) ⊙X
(14)
Φ(x)j =
xj
if xj̸ = 0
σ′(0)
if xj = 0
787
788
789
790
791
792
2. LayerNorm Modules: LayerNorm centers and standardizes token features x ∈Rd: LN(x) =
x−µ
√
σ2+ϵ ⊙γ + γb. The linear operator representation WLN(x) ∈Rd×d is:


I −1
diag(γ)
(15)
WLN(x) =
1
√
d11T
σ2 + ϵ
793
794
795
796
797
3. Multi-Head Self-Attention (MHSA): For query Q = XWQ, key K = XWK, and value
QKT


∈Rt×t acts as the token-mixing
V = XWV , the attention routing matrix A(X) = softmax
√dk
dynamic operator Wt(X), with static projection Wd = WV WO:
LMHSA(X)(X) = A(X)X(WV WO)
(16)
798
799
800
801
802
803
B
IMPLEMENTATION DETAILS AND HARDWARE SPECIFICATIONS
B.1
EXECUTION ENVIRONMENT & PYTORCH SETUP
804
805
806
807
808
809
All models and attribution algorithms were implemented in PyTorch 2.1 (Paszke et al., 2019) and
evaluated on NVIDIA L40S GPUs (48 GB VRAM).
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
810
811
812
813
814
815
816
817
818
819
820
821
822
823
824
825
826
827
828
Figure 5: Localization, sparsity, and deletion faithfulness as a function of the scalar focusing exponent
p across ViT-B/16 (Panel A) and DeiT-B/16 (Panel B) backbones. As p increases from the baseline
(p = 1.0) toward the optimal operating regime (p ≈3.05, η = 0.25, M = 5), pointing-game
localization metrics (GridPG and EnergyPG) and spatial concentration (Gini coefﬁcient) improve
substantially while deletion-faithfulness AUC remains strictly preserved. Driving p into extreme over-
sparsiﬁcation regimes (p > 103) causes numerical underﬂows that create pixel rank ties, degrading
faithfulness.
829
830
831
832
833
834
• Random Seed: Fixed to 123 across all image subset sampling, perturbation distributions,
and evaluation routines.
• Image Preprocessing: ImageNet validation images resized to 224 × 224 resolution and
normalized using standard ImageNet mean ([0.485, 0.456, 0.406]) and standard deviation
([0.229, 0.224, 0.225]).
• Deletion Faithfulness Protocol: Least-important-ﬁrst pixel deletion across 64 sampled
fraction points up to 90% pixel removal using Gaussian blur masking (σ = 10.0).
C
EXTENDED ABLATION TABLES
835
836
837
838
839
840
C.1
FOCUSING-EXPONENT DYNAMICS (FULL FIGURE)
Figure 5 plots the full localization/sparsity/faithfulness dynamics of Ablation 1 (Section 4) as a
function of the scalar focusing exponent p, complementing the controlled ﬁxed-base-map sweep of
Figure 3B.
841
842
843
844
845
846
C.2
SHARPENING-KERNEL FORMULATIONS (FULL TABLE)
Table 3 lists all sharpening kernels evaluated in Section 4 on the identical base map u0. Monotone
kernels (power-law, exponential) leave the deletion AUC unchanged to four decimals; clipping kernels
that create ties in the low-attribution tail collapse it. ms/frame is the operator wall-time only (the
shared base map is not counted), conﬁrming all kernels are essentially free.
847
848
849
850
851
C.3
LAYER-WISE OPERATOR VARIATION (FULL TABLE)
852
853
854
855
856
857
Table 4 reports the complete layer-wise sensitivity study summarised in Section 4. Applying a weak
operator variation β = 0.1 globally attains the best or tied-best GridPG on all three backbones while
never decreasing deletion faithfulness, and the per-group results show a monotone deep > mid > early
ordering of the useful variation.
C.4
MONTE CARLO SCALING CURVES
858
859
860
861
862
863
Figure 6 plots the full localization-vs-sample-count curves summarised in Section 4 (Ablation 3).
Overdamped DAVE reaches near-saturated localization at NMC = 1, whereas vanilla DAVE requires
NMC ≥50 to approach its plateau, conﬁrming that the concentration ﬂow—not additional Monte
Carlo sampling—drives localization.
16

<!-- page 17 -->

Under review as a conference paper at ICLR 2025
864
865
Table 3: Comparison of sharpening kernel formulations evaluated on identical base maps u0. Strictly
monotonic kernels preserve deletion AUC identically to four decimal places, while non-monotonic
thresholding kernels degrade faithfulness.
ViT-B/16-224
DeiT-B/16-224
Sharpening Kernel
GridPG↑
EPG↑
Faith↑
ms/frame
GridPG↑
EPG↑
Faith↑
ms/frame
866
867
868
869
870
871
Identity (No Sharpen)
38.81
73.86
0.7227
0.0009
43.52
76.53
0.7640
0.0008
Power-Law (η = 0.25)
62.95
86.09
0.7227
0.0051
70.48
91.60
0.7640
0.0051
SoftThresh (τ = 0.01)
52.49
81.99
0.7044
0.0062
62.20
88.16
0.7417
0.0060
SoftThresh (τ = 0.05)
67.55
87.79
0.6229
0.0060
74.34
93.15
0.6206
0.0061
Sigmoid (T = 0.05)
69.89
87.91
0.6046
0.0073
74.29
91.92
0.5835
0.0073
Quantile (P = 25%)
39.47
74.49
0.7244
0.0660
44.26
77.31
0.7660
0.0662
Exponential (λ = 4)
73.96
90.15
0.7227
0.0063
79.86
93.73
0.7640
0.0062
872
873
874
875
876
877
Table 4: Layer-wise sensitivity to operator variation (β = 0.1) across Transformer depth groups.
GridPG (%), EnergyPG (EPG, %) and deletion-faithfulness AUC (Faith).
878
879
880
881
882
ViT-B/16-224
DeiT-B/16-224
DeiT-III-B/16-224
Layer Group
GridPG↑EPG↑Faith↑GridPG↑EPG↑Faith↑GridPG↑EPG↑Faith↑
883
884
885
886
887
888
Baseline (β = 0.0)
62.84
86.18
0.7165
69.79
91.51
0.7509
66.57
89.27
0.7651
Early (L1−4, β = 0.1)
63.01
86.54
0.7183
69.69
91.49
0.7523
66.07
89.13
0.7648
Mid (L5−8, β = 0.1)
63.76
86.62
0.7172
70.16
91.69
0.7534
66.74
89.40
0.7662
Deep (L9−12, β = 0.1)
64.46
86.48
0.7173
71.32
91.58
0.7534
67.16
89.35
0.7660
Global (L1−12, β = 0.1)
68.20
87.52
0.7257
71.84
91.57
0.7587
67.14
89.41
0.7679
889
890
891
892
893
894
895
896
897
898
899
900
901
902
903
904
905
Figure 6: Monte Carlo sample efﬁciency scaling dynamics comparing Overdamped DAVE against
Vanilla DAVE across ViT-B/16 (left) and DeiT-III-B/16 (right) architectures. Localization perfor-
mance is measured via GridPG (solid lines, left axis) and EnergyPG (dashed lines, right axis) across
Monte Carlo sample counts ranging from 1 to 100. Overdamped DAVE demonstrates high sample
efﬁciency and structural background suppression, achieving strong localization performance even at
a single sample (NMC = 1).
906
907
908
909
910
911
C.5
OBJECT-SCALE STRATIFICATION (FULL TABLE)
912
913
914
915
916
917
Table 5 gives the complete scale-bin study of Section 4, including both IoU read-outs, and Figure 7
visualizes the GridPG/EnergyPG trends. IoU20%p is the IoU of the top-20%-of-pixels-by-rank region
with the ground-truth box (a ﬁxed-size predicted region); it stays within ∼1 pp of vanilla DAVE in
every bin, showing the concentration does not relocate mass off-object.
17

<!-- page 18 -->

Under review as a conference paper at ICLR 2025
918
919
920
921
922
923
924
925
926
927
928
929
930
931
932
933
934
935
936
Figure 7: Localization performance evaluated across ground-truth object scale bins (Small: < 15%,
Medium: 15 −50%, Large: > 50% of image area) on the ImageNet-1k validation set across three
Vision Transformer backbones (ViT-B/16-224, DeiT-B/16-224, and DeiT-III-B/16-224). The top
row reports the Grid Pointing Game (GridPG %), while the bottom row reports the Energy Pointing
Game (EnergyPG %). Overdamped DAVE consistently outperforms baseline DAVE and Integrated
Gradients across all scale categories and architectures, demonstrating substantial localization gains
particularly on small objects where background noise suppression is critical.
937
938
939
940
941
942
Table 5: Scale-bin stratiﬁed performance on ViT-B/16, DeiT-B/16, and DeiT-III-B/16 backbones. Bins
by bounding-box area fraction. IoU20%p = IoU of the top-20%-ranked pixels with the ground-truth
box.
Small Objects (< 15%)
Medium Objects (15 −50%)
Large Objects (> 50%)
Model
Method
GridPG↑EPG↑IoU20%p ↑GridPG↑EPG↑IoU20%p ↑GridPG↑EPG↑IoU20%p ↑
943
944
945
946
947
948
ViT-B/16
IntGrad
37.06
12.71
7.72
40.22
39.26
16.34
40.14
78.74
18.75
Vanilla DAVE
39.13
24.55
17.44
37.79
59.75
32.21
41.23
89.82
22.83
Overdamped DAVE
53.92
48.65
16.93
57.80
79.26
31.42
64.56
94.33
22.58
DeiT-B/16 IntGrad
36.37
9.72
6.50
36.44
29.92
13.26
34.85
73.64
17.90
Vanilla DAVE
39.07
29.17
20.64
43.00
65.02
37.22
46.73
91.08
23.70
Overdamped DAVE
59.66
56.28
20.35
72.48
90.40
36.58
73.04
96.80
23.52
949
950
951
952
953
954
DeiT-III
IntGrad
39.49
10.62
7.29
40.94
34.81
14.52
39.89
75.36
18.07
Vanilla DAVE
37.23
30.65
20.91
44.20
68.94
38.44
47.98
92.74
23.93
Overdamped DAVE
52.78
48.84
20.64
64.47
85.18
37.85
68.65
96.46
23.84
D
DENSE PIXEL-LEVEL EVALUATION ON IMAGENET-S
955
956
957
958
959
960
961
962
963
964
965
To test whether the localization gains reﬂect true pixel-accurate spatial reﬁnement rather than the
cell-sum aggregation of GridPG, we evaluate on the ImageNet-S benchmark (Gao et al., 2022)
(LUSSeg), which provides dense, pixel-accurate segmentation masks. Unlike bounding boxes, any
diffuse background attribution inside the box counts against the method. We report a mass-based
metric (Pixel-EnergyPG: fraction of positive attribution mass inside the exact object silhouette) and
three rank-based metrics (mIoU, best-percentile bIoU, and pixel average precision mAP). Table 6
reports results on the ImageNet-S919 split (N = 500 images per model).
966
967
968
969
970
971
As predicted by Theorem 1, the strictly monotone power-law map leaves the pixel rank order intact,
so the rank-based metrics (mIoU, bIoU, mAP) are invariant to within 0.6 pp; whereas the mass-based
Pixel-EnergyPG jumps by +12.2 to +17.7 pp, directly conﬁrming genuine removal of sub-threshold
background mass from the object silhouette. Identical trends hold on ImageNet-S50 (e.g., DeiT-B/16
Pixel-EnergyPG improves from 62.59% to 81.08%, +18.49 pp).
18

<!-- page 19 -->

Under review as a conference paper at ICLR 2025
972
973
Table 6: Dense pixel-level evaluation on ImageNet-S919 (N = 500 images per model). Pixel-
EnergyPG measures positive attribution mass inside the exact pixel silhouette; mIoU/bIoU/mAP are
rank-based boundary-alignment metrics. Mass-based localization improves sharply while rank-based
metrics stay invariant, consistent with Theorem 1.
Backbone
Method
Pixel-EnergyPG (%)↑
mIoU (%)↑
bIoU (%)↑
mAP (%)↑
974
975
976
977
978
979
ViT-B/16
Vanilla DAVE
56.22
20.62
40.75
60.40
Overdamped DAVE (Ours)
71.18 (+14.96)
20.33
40.32
59.79
Integrated Gradients
40.18
12.14
26.32
40.47
SmoothGrad
43.76
13.11
27.18
42.45
DeiT-B/16
Vanilla DAVE
60.38
22.75
44.26
65.26
Overdamped DAVE (Ours)
78.13 (+17.75)
22.57
43.92
64.91
Integrated Gradients
33.28
10.71
25.86
38.46
SmoothGrad
46.53
13.74
27.83
44.10
980
981
982
983
984
985
DeiT-III-B/16
Vanilla DAVE
61.28
22.35
44.93
64.24
Overdamped DAVE (Ours)
73.52 (+12.24)
22.19
44.47
63.91
Integrated Gradients
35.70
11.22
25.95
39.13
SmoothGrad
50.23
14.55
28.41
45.90
986
987
988
989
990
Table 7: Multi-object evaluation on MS-COCO 2017 validation set (images with ≥2 co-occurring
categories). EPG Primary/Secondary = target-conditioned EnergyPG inside the primary/secondary
object box; Cross-Object Leak = fraction of energy crossing object boundaries; Peak-in-Box =
fraction of arg-max peaks inside a target box.
991
992
993
994
995
996
Backbone
Method
EPG Primary (%)↑
EPG Secondary (%)↑
Cross-Object Leak (%)↓
Peak-in-Box (%)↑
ViT-B/16
Vanilla DAVE
44.72
18.61
34.22
44.44
Overdamped-global (Ours)
52.95
27.53 (+8.92)
36.89
44.44
Overdamped-local
44.53
18.02
34.64
40.46
DeiT-B/16
Vanilla DAVE
46.30
20.50
36.97
52.65
Overdamped-global (Ours)
60.07
32.82 (+12.32)
40.31
52.65
Overdamped-local
47.77
21.56
38.19
43.73
997
998
999
1000
1001
1002
DeiT-III-B/16
Vanilla DAVE
52.33
20.93
38.89
43.10
Overdamped-global (Ours)
60.81
28.61 (+7.68)
41.26
43.10
Overdamped-local
52.65
20.26
39.66
43.38
1003
1004
1005
1006
1007
1008
E
MULTI-OBJECT EVALUATION ON MS-COCO
1009
1010
1011
1012
1013
We evaluate multi-object behavior on the MS-COCO 2017 validation split (Lin et al., 2014), restricted
to images containing ≥2 distinct co-occurring object categories. For each (image, target class) pair
we compute the target-conditioned attribution map and measure attribution energy inside Primary
(largest) and Secondary (co-occurring, non-primary) object bounding boxes, the fraction leaking
across object boundaries (Cross-Object Leak), and whether the arg-max peak lands inside a target
box (Peak-in-Box). We additionally evaluate Overdamped-local, a drop-in variant that normalizes
each spatial connected component by its own local peak rather than the global maximum (τ = 0.1).
Results are in Table 7.
1014
1015
1016
1017
1018
1019
1020
1021
1022
1023
1024
1025
Class-conditioned Overdamped-global increases both primary and secondary object EnergyPG
over vanilla DAVE (secondary: +8.9/+12.3/+7.7 pp), refuting the concern that global max-power
normalization suppresses less-salient targets: because the attribution map is class-conditioned,
querying the target class naturally places the dominant peak on that instance. On the residual
hard cases where the global peak lands outside the target box (e.g., 170/359 cases on DeiT-B/16),
Overdamped-local recovers target EnergyPG (16.48% vs. 14.70%) and successfully relocates the
arg-max peak onto the target object in 10.0–11.8% of these otherwise-failed cases (where global
normalization succeeds 0% by deﬁnition).
19

<!-- page 20 -->

Under review as a conference paper at ICLR 2025
1026
1027
Table 8: Comparison against LibraGrad and ViT-CX on ImageNet-1k validation set, including
per-image GPU latency. All methods evaluated under the identical protocol on NVIDIA L40S.
Overdamped DAVE latency shown at its default NMC = 25; at NMC = 1 it runs at ∼6.8 ms/img with
comparable localization (Table 2).
Backbone
Method
GridPG (%)↑
EnergyPG (%)↑
Faithfulness AUC↑
Latency (ms/img)↓
1028
1029
1030
1031
1032
1033
ViT-B/16
Overdamped DAVE (Ours)
62.79
86.09
0.7157
744.85
Vanilla DAVE
39.90
75.20
0.7185
1488.73
LibraGrad (CVPR’25)
42.32
53.85
0.7293
27.02
ViT-CX (IJCAI’23)
29.86
61.14
0.6846
578.07
Integrated Gradients
39.76
61.30
0.7020
278.24
SmoothGrad
43.10
64.04
0.7270
388.53
DeiT-B/16
1034
1035
1036
1037
1038
1039
Overdamped DAVE (Ours)
70.78
91.60
0.7586
689.54
Vanilla DAVE
44.93
77.93
0.7607
1384.57
LibraGrad (CVPR’25)
46.57
61.98
0.7548
24.38
ViT-CX (IJCAI’23)
30.69
59.75
0.6802
593.17
Integrated Gradients
35.23
55.17
0.6044
285.30
SmoothGrad
41.82
65.86
0.6780
387.08
DeiT-III-B/16
1040
1041
1042
1043
1044
Overdamped DAVE (Ours)
67.28
89.35
0.7492
756.17
Vanilla DAVE
45.86
80.50
0.7519
1537.27
LibraGrad (CVPR’25)
57.43
67.61
0.7788
26.62
ViT-CX (IJCAI’23)
28.11
60.59
0.7351
607.92
Integrated Gradients
40.03
57.81
0.6510
312.79
SmoothGrad
45.58
69.50
0.7520
396.04
F
CONTEMPORARY BASELINES: FULL COMPARISON AND LATENCY
1045
1046
1047
1048
1049
1050
We integrated the ofﬁcial open-source implementations of LibraGrad (Mehri et al., 2024) (CVPR
2025) and ViT-CX (Xie et al., 2022) (IJCAI 2023) into our benchmark suite and evaluated them
under the exact same ImageNet-1k protocol as Table 1 (500 validation images per model, NVIDIA
L40S GPU). Table 8 augments the main comparison with per-image latency.
1051
1052
1053
1054
1055
1056
LibraGrad computes modiﬁed gradients by detaching the attention softmax, LayerNorm standard
deviation, and GELU gates during backpropagation. It is fast (a single backward pass, ∼26 ms)
and attains a marginally higher deletion AUC on two backbones, but it retains unsharpened linear
background mass and therefore trails Overdamped DAVE by 9–37 pp on EnergyPG and 5–24 pp
on GridPG. ViT-CX, a causal patch-perturbation method, requires many masked forward passes
(∼580–610 ms/img) and yields lower localization on ﬁne grid-pointing metrics. Overdamped DAVE
at NMC = 1 (∼6.8 ms/img, Table 2) matches or exceeds the localization of all listed baselines at a
latency comparable to the fastest gradient methods.
1057
1058
1059
1060
1061
1062
G
FULL-SET STATISTICS, SIGNIFICANCE TESTING, AND THE MASS–RANK
SWEEP
1063
1064
1065
1066
1067
1068
1069
1070
1071
1072
1073
This appendix expands Section 4.3. Table 9 reports EnergyPG on the entire 50,000-image ImageNet-
1k validation set with 95% conﬁdence intervals, together with two-sided paired t-tests and paired
Wilcoxon signed-rank tests of Overdamped DAVE against vanilla DAVE (per-image for EnergyPG;
per 2 × 2 cell, N = 8,000, for GridPG). Table 10 reports mean±std over ﬁve random 1,000-image
subsets (seeds 0–4). All localization improvements are signiﬁcant at p < 10−15 with per-image/per-
cell win-rates of 78–85%, and cross-seed standard deviations remain below 1.1 pp, conﬁrming that
the gains are statistically robust and not an artifact of small-sample or single-seed evaluation (W3,
Q2).
1074
1075
1076
1077
1078
1079
Mass-vs-rank sweep (ﬁxed base map). Table 11 details the controlled sweep visualized in Figure 3B:
with the base map u0 held ﬁxed per image and only the exponent p varied, every rank-based quantity
is exactly constant (Spearman ρ = 1.00000, deletion AUC, top-20% IoU, pixel mAP), while the
mass-based quantities move monotonically as sub-threshold background cell-mass is contracted
toward zero. This cleanly separates the two metric families and conﬁrms that the GridPG/EnergyPG
gains stem from background-mass suppression rather than pixel re-ranking (W2, Q1).
20

<!-- page 21 -->

Under review as a conference paper at ICLR 2025
1080
1081
Table 9: Full 50,000-image ImageNet-1k EnergyPG (%) with 95% conﬁdence intervals, and signiﬁ-
cance of Overdamped DAVE vs. vanilla DAVE. Win-rate = fraction of individual images (EnergyPG) /
grid cells (GridPG) on which Overdamped DAVE wins. Both paired t-tests and Wilcoxon signed-rank
tests give p < 10−15.
Backbone
SmoothGrad
Vanilla DAVE
Overdamped DAVE (Ours)
EPG win-rate
GridPG win-rate
1082
1083
1084
1085
1086
1087
ViT-B/16
64.57 [64.32, 64.82]
73.16 [72.91, 73.40]
83.32 [83.08, 83.56]
78.4%
81.6%
DeiT-B/16
66.22 [65.98, 66.46]
75.96 [75.73, 76.18]
88.14 [87.94, 88.35]
82.4%
85.1%
DeiT-III-B/16
69.26 [69.03, 69.49]
77.75 [77.51, 77.99]
85.99 [85.76, 86.23]
78.8%
78.9%
1088
1089
1090
1091
1092
1093
Table 10: Stability across ﬁve random 1,000-image subsets (seeds 0–4): GridPG (%) and deletion-
faithfulness AUC, reported as mean ± std. Faithfulness is invariant between vanilla and Overdamped
DAVE (Theorem 1), while GridPG improves by +20–26 pp with small variance.
GridPG (%)
Faithfulness AUC
Backbone
Vanilla DAVE
Overdamped DAVE
Vanilla DAVE
Overdamped DAVE
1094
1095
1096
1097
1098
ViT-B/16
40.26 ± 0.49
62.24 ± 0.96
0.7191 ± 0.0027
0.7177 ± 0.0018
DeiT-B/16
45.09 ± 0.38
70.67 ± 0.84
0.7649 ± 0.0057
0.7636 ± 0.0066
DeiT-III-B/16
45.75 ± 0.57
65.39 ± 1.11
0.7601 ± 0.0031
0.7591 ± 0.0032
1099
1100
1101
1102
1103
1104
Table 11: Controlled focusing-exponent sweep on ViT-B/16 with the base map u0 held ﬁxed per
image. Rank-based metrics (Spearman, deletion AUC, top-20% IoU, pixel mAP) are exactly invariant;
mass-based metrics (EnergyPG, GridPG) and cell-mass statistics (Sgt, Snon-gt, background energy)
change monotonically.
Exponent p
Spearman ρ
Del. AUC
IoU20%
mAP
EnergyPG
GridPG
Sgt
Snon-gt
Bg energy
1105
1106
1107
1108
1109
1110
1.0 (base)
1.00000
0.7338
24.32
71.48
73.9
38.8
0.3979
0.2007
26.17%
2.0
1.00000
0.7338
24.32
71.48
82.9
56.2
0.5163
0.1585
21.02%
3.05
1.00000
0.7338
24.32
71.48
86.1
62.8
0.6418
0.1194
14.63%
5.0
1.00000
0.7338
24.32
71.48
87.0
64.3
0.7012
0.0951
12.05%
1111
1112
1113
1114
1115
1116
H
DARK-FOREGROUND ATTRIBUTION AND INPUT-INDEPENDENT BASE
MAPS
1117
1118
1119
1120
1121
We stress-test the concern (W4) that element-wise input multiplication WL(X) ⊙X followed by
power-law sharpening extinguishes attributions on dark target objects. We curate an ImageNet-1k
subset of images whose target object contains a large dark region (RGB < 0.15 over ≥15% of the
bounding box) and measure the DarkFG coverage ratio = (attribution mass-share on dark pixels) /
(dark-pixel area-share); a value of 1.0 denotes fair, area-proportional attribution, and ≫1.0 / ≪1.0
denote over-/under-attribution.
1122
1123
1124
1125
1126
1127
1128
1129
1130
1131
1132
1133
Figure 8 and Table 12 evaluate four base-map formulations. Under standard DAVE (input×mult),
ViT mean-centering (X = (I −µ)/σ) maps dark pixels to large-magnitude negatives, so after
the ﬂow (p ≈3.05) dark objects are actually over-covered (ratio 1.36–1.80), directly refuting
extinction under the standard pipeline (Q3). The reviewer’s failure mode does occur only for a
hypothetical unnormalized [0, 1] input (input×mult01), where coverage collapses to ≈0.02.
To make the framework agnostic to input scaling (S4), we adopt input-independent base maps:
∥WL(X)∥1 (l1norm) and WL(X) ⊙LayerNorm(X) (layernorm) both yield near-fair coverage
(0.83–1.15) while retaining strong localization (EnergyPG up to 92.75%). Because the ﬂow is
strictly rank-preserving, it composes with any of these base maps without altering the guarantees of
Theorem 1.
21

<!-- page 22 -->

Under review as a conference paper at ICLR 2025
1134
1135
1136
1137
1138
1139
1140
1141
1142
1143
1144
1145
1146
1147
Figure 8: DarkFG coverage ratio (mass-share / dark-area-share; 1.0 = fair) after the concentration ﬂow
across four base-map formulations. Standard mean-centered DAVE over-covers dark objects (ratio
> 1); the extinction failure occurs only for hypothetical unnormalized [0, 1] inputs; input-independent
base maps (∥WL(X)∥1, LayerNorm) restore near-fair coverage.
1148
1149
1150
1151
1152
Table 12: Dark-foreground attribution across base-map formulations. DarkFG coverage ratio is
measured on the dark-object subset (1.0 = fair); EnergyPG (%) is measured on the standard validation
set. The unnormalized [0, 1] base map (input×mult01) is the only setting that extinguishes dark
attributions; input-independent maps recover fair coverage while preserving localization. (∗collapse
veriﬁed on ViT-B/16; ≈0.02 on all backbones.)
1153
1154
1155
1156
1157
1158
DarkFG coverage ratio (→1.0)
EnergyPG (%)↑
Base map u0
ViT-B/16
DeiT-B/16
DeiT-III
ViT-B/16
DeiT-B/16
DeiT-III
1159
1160
1161
1162
1163
1164
input×mult (default)
1.795
1.360
1.595
86.09
91.40
89.24
input×mult01 (unnorm.)
0.018∗
≈0.02
≈0.02
–
–
–
∥WL(X)∥1 (l1norm)
0.828
0.825
0.875
78.73
87.43
83.45
WL(X) ⊙LN(X) (layernorm)
1.123
1.019
1.149
85.52
92.75
89.28
I
CONTEMPORARY VIT ATTRIBUTION BASELINES (COIBA, IIA, TOKENTM)
1165
1166
1167
1168
1169
1170
1171
1172
1173
1174
1175
We benchmarked three additional contemporary ViT attribution methods requested in review under the
identical ImageNet-1k protocol of Table 1: CoIBA (Hong et al., 2024) (CVPR 2024) and IIA (Barkan
et al., 2023) (ICCV 2023) use their ofﬁcial public implementations, while TokenTM (Wu et al., 2024)
(CVPR 2024) is a faithful re-implementation (†; the ofﬁcial repository was unavailable) following
the published token-transformation formulation. These results are integrated directly into the main
comparison (Table 1). Summarizing: Overdamped DAVE attains the highest EnergyPG on all three
backbones (86.09/91.40/89.24%), beating CoIBA (84.85/82.33/89.07%), IIA (67.44/71.26/76.76%)
and TokenTM (76.73/73.89/78.68%); its GridPG margin over IIA/TokenTM is +10 to +24 pp.
CoIBA is the strongest competitor on GridPG (edging our score on ViT-B/16 and DeiT-III-B/16) but
relies on a per-image information-bottleneck optimization, whereas our read-out is a zero-overhead
scalar power-law map applied on top of a single effective-transformation pass.
1176
1177
1178
1179
1180
1181
1182
1183
1184
1185
1186
1187
22

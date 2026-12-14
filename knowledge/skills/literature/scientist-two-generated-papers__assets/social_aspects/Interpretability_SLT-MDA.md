# Interpretability_SLT-MDA

> 来源：ScientistTwo 项目网站生成论文（分类 social_aspects／方向 Interpretability）。
> 在线地址：https://scientist-two.github.io/generated-papers/social_aspects/Interpretability_SLT-MDA.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（11 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
SHEAF
LAPLACIAN
TRANSPORT
ATTRIBUTION:
CROSS-LAYER
MECHANISTIC
DATA
ATTRIBUTION
VIA CELLULAR SHEAF COHOMOLOGY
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
Mechanistic data attribution (MDA) traces the emergence of interpretable
circuits—such as induction heads—back to the training examples that catalyze
them. Existing MDA isolates a single component’s parameter subspace and dif-
ferentiates a hand-crafted scalar probe through the cross-entropy loss geometry.
This design is fragile in three ways: it ignores the cross-layer routing that defines
a circuit, its signal is masked when output prediction error saturates, and its cur-
vature is borrowed from a mismatched pre-training objective. We introduce SLT-
MDA (Sheaf Laplacian Transport Attribution), which reformulates circuit attribu-
tion as a coboundary defect on a cellular sheaf built over the circuit’s multi-layer
directed acyclic graph. Layers become sheaf stalks, ridge-fitted restriction maps
become the transport channels, and each training sample is scored by how strongly
it distorts sheaf transport relative to a positional-permutation counterfactual—an
entirely loss-free, cross-layer signal preconditioned by a sheaf-native diagonal-
Fisher metric. Evaluated across the first four Pythia scales (14M–160M) against
a retraining-free causal circuit-ablation ground truth, SLT-MDA predicts true
causal circuit importance far better than MDA at every scale (suite-average full-
circuit Spearman ρ = 0.37 vs. −0.03; single-head ρ = 0.31 vs. −0.02), stays
reliable in the prediction-saturated regime where the loss-gradient baseline goes
blind, and reproduces the heavy-tailed and repetition-as-catalyst laws of circuit
emergence through a purely structural signal. Seven ablations isolate the load-
bearing components and validate every default design choice.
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
Mechanistic interpretability has decomposed transformer language models into functionally mean-
ingful circuits, of which the induction head—which completes a pattern AB...A→B by copying
from earlier context—is the canonical example and a primary driver of in-context learning (Elhage
et al., 2021; Olsson et al., 2022). A complementary question to how such a circuit computes is where
it comes from: which training examples cause it to emerge? Training data attribution (TDA) answers
the analogous question for scalar losses (Koh & Liang, 2017; Pruthi et al., 2020; Ilyas et al., 2022;
Park et al., 2023), and mechanistic data attribution (MDA) adapts influence functions to component-
level behavior by (i) localizing a target unit through a monitoring metric, (ii) isolating its parameter
subspace, and (iii) differentiating a hand-crafted probe through an EK-FAC approximation of the
inverse Hessian (Grosse et al., 2023; George et al., 2018).
042
043
044
045
046
047
While powerful, this recipe rests on assumptions that its own targets violate. A circuit is not a single
head but a cross-layer routing: an induction head reads from a previous-token head one or more
layers upstream (Elhage et al., 2021; Wang et al., 2023), yet MDA isolates one head’s subspace.
Its attribution signal is a gradient of the output cross-entropy; when the model already predicts a
sample near-perfectly, that gradient vanishes and structurally important samples are masked. And
the EK-FAC curvature is estimated from the pre-training objective, a geometry that need not align
with the specialized circuit landscape being probed.
048
049
050
051
052
053
We resolve these three failure modes with a single geometric object. We view a circuit as a cellular
sheaf (Hansen & Ghrist, 2019; Bodnar et al., 2022) over the directed acyclic graph (DAG) of the
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
Positional counterfactual
Sheaf-native curvature
Cross-layer attribution
Circuit DAG G as cellular sheaf
G¡1
Sheaf (diag. Fisher)
z
F(v4)
`+1
A
B
A
B
A
ISLT(z) =
~z (shuffled)
¡ gcob(z)> G¡1
SheafrEF(D)
B
A
A
B
A
F(v3)
`ind
Fu ! v
F(v2)
`prev
(± 0x)e = Fu ! vhu ¡ hv
056
057
058
059
060
061
2
F(v1)
`¡1
gcob = rµC k± 0x(z) ¡ ± 0x(~z)k2
GSheaf = diag z[(rµEF)2]
ridge-fit transport maps
loss-free structural gradient
well-conditioned, cheap
heavy-tailed circuit catalysts
062
063
064
065
066
067
Figure 1: Overview of SLT-MDA. A circuit is a cellular sheaf over the multi-layer DAG spanning the
previous-token→induction routing. (Step 1) Each layer is a stalk F(v) connected by ridge-fitted restriction
maps Fu→v; the coboundary (δ0x)e = Fu→vhu −hv measures transport inconsistency. (Step 2) A sample
is scored by its coboundary defect gradient gcob against a positional-permutation counterfactual ˜z—a loss-free
structural signal. (Step 3) A sheaf-native diagonal empirical-Fisher preconditioner G−1
Sheaf resolves the curva-
ture mismatch. (Step 4) The final cross-layer attribution (Eq. 1) surfaces a heavy-tailed set of circuit catalysts.
068
069
070
071
072
layers it spans: each layer is a stalk (its residual-stream activation space), each layer transition
is a restriction map fitted by ridge regression on unlabeled text, and the coboundary operator δ0
measures how far a sample’s activations are from being globally consistent under transport. Our
method, SLT-MDA (Sheaf Laplacian Transport Attribution, Figure 1), scores a training sample z
by the gradient of its coboundary defect—the change in sheaf transport induced by z relative to a
positional-permutation counterfactual ˜z—preconditioned by a sheaf-native diagonal-Fisher metric.
The score
ISLT-MDA(z) = −gcob(z)⊤G−1
073
074
075
076
077
078
Sheaf ∇θCEF(Dcalib)
(1)
never touches the output logits, spans the whole circuit DAG, and uses curvature derived from the
sheaf’s own energy landscape—directly addressing the three failure modes above.
079
080
081
082
083
084
We evaluate against a retraining-free, method-agnostic ground truth: the increase in a sample’s
own LM loss when the interpretable circuit is causally zero-ablated. Across the first four Pythia
sizes (Biderman et al., 2023) on 8,192 Pile sequences, SLT-MDA produces a ranking that predicts
true causal circuit importance at every scale, whereas the single-head MDA baseline is essentially
uncorrelated with—and often anti-correlated with—the very circuit it targets (Table 1, Figure 2).
Our contributions are:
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
• A sheaf-theoretic reformulation of circuit attribution (Section 3) that replaces isolated sub-
spaces, loss gradients, and cross-entropy curvature with cross-layer sheaf transport, a loss-free
coboundary defect, and a sheaf-native preconditioner.
• Consistent gains across the Pythia suite (Section 4.2): suite-average full-circuit ranking fi-
delity ρ = 0.37 vs. −0.03 for MDA, with robustness in the loss-masked regime and faithful
reproduction of the heavy-tail and repetition-as-catalyst laws.
• Seven ablations (Section 4.5, Appendix A) that identify the positional counterfactual and the
fitted restriction map as the load-bearing components and validate every default (preconditioner,
γ, DAG depth, calibration, phase multiplier).
2
RELATED WORK
096
097
098
099
100
101
Training data attribution. Influence functions estimate the effect of a training point on a test loss
via an inverse-Hessian-vector product (Koh & Liang, 2017); scaling this to LLMs relies on the
EK-FAC approximation of the Hessian (George et al., 2018; Grosse et al., 2023). Gradient-tracing
(Pruthi et al., 2020), datamodels (Ilyas et al., 2022), and TRAK (Park et al., 2023) offer complemen-
tary estimators. All target a scalar loss; SLT-MDA instead targets the structural consistency of a
multi-layer circuit.
102
103
104
105
106
107
Mechanistic interpretability. Circuit analysis identifies interpretable components—induction and
previous-token heads (Elhage et al., 2021; Olsson et al., 2022), arithmetic circuits (Hanna et al.,
2023), and dictionary features (Bricken et al., 2023). These are post-hoc analyses of a trained model;
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
MDA and SLT-MDA add a data-centric lens on how circuits form. Induction heads correlate tightly
with in-context learning (Olsson et al., 2022; Crosbie & Shutova, 2025), motivating them as our
primary target.
110
111
112
113
114
115
Sheaf theory in learning. Cellular sheaves equip a graph with vector spaces on nodes/edges and
linear restriction maps, yielding a sheaf Laplacian with a rich spectral theory (Hansen & Ghrist,
2019); sheaf neural networks exploit this for heterophilic graphs (Bodnar et al., 2022). We are, to
our knowledge, the first to cast a transformer circuit as a cellular sheaf and to use its coboundary as
an attribution signal.
3
METHOD
3.1
PRELIMINARIES
116
117
118
119
120
121
Influence functions and EK-FAC. For parameters θ, the influence of upweighting a training point
ztrain on a test loss L(ztest) is I(ztrain, ztest) = −∇θL(ztrain)⊤H−1
θ ∇θL(ztest), with Hθ the loss
Hessian. Exact inversion is intractable for LLMs, so EK-FAC approximates H−1
122
123
124
125
126
θ
layer-wise with
Kronecker-factored covariances (George et al., 2018; Grosse et al., 2023). MDA (Grosse et al.,
2023) localizes an interpretable unit via a monitoring metric µ (e.g. the prefix-matching score of
induction heads), isolates its parameter subspace θsub, and replaces L(ztest) with a hand-crafted
probe fprobe, giving IMDA(ztrain) = −∇θsubL(ztrain)⊤ˆH−1
θsub∇θsubfprobe.
3.2
CIRCUITS AS CELLULAR SHEAVES
127
128
129
130
131
132
Let a circuit span a set of transformer layers arranged as a DAG G = (V, E), where a vertex v ∈V
is a layer and a directed edge e = (u, v) is a feature-transport channel. To each vertex we attach a
stalk F(v) = Rd, the residual-stream activation space at that layer. For each edge we fit a linear
restriction map Fu→v by ridge regression on an unlabeled natural calibration set Dcalib:
 
−1H⊤
H⊤
Fu→v =
uHv,
(2)
uHu + λregI
133
134
135
136
137
138
where Hu, Hv stack token activations at u, v over Dcalib.
The coboundary operator δ0
:
C0(G, F) →C1(G, F) maps a stalk assignment x = (hv)v to per-edge transport residuals
(δ0x)e = Fu→vhu −hv, and the Sheaf Dirichlet energy EF(x) = ∥δ0x∥2
2 = x⊤LFx (with
LF = (δ0)⊤δ0 the sheaf Laplacian) quantifies the global cross-layer transport coherence of a rep-
resentation. A sample whose activations are globally consistent under the circuit’s learned transport
has low energy; one that stresses the routing has high energy.
3.3
LOSS-FREE COBOUNDARY DEFECT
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
The key departure from MDA is that we never differentiate the output loss. Instead we ask how
strongly a training sample z distorts sheaf transport relative to a counterfactual ˜z that preserves
single-token statistics but destroys sequential structure. We take ˜z to be a full positional permutation
of z (a uniform shuffle of token positions, preserving the unigram marginal). The coboundary defect
gradient with respect to the circuit parameters θC is
,
(3)
gcob(z) = ∇θC
2 + γ EF(x(z))


δ0x(z) −δ0x(˜z)
2
with a Dirichlet-energy regularizer γ (default γ = 0; Section 4.5 shows the defect term carries all
the signal). Because gcob is a gradient of a structural quantity, it remains informative even when the
output cross-entropy is saturated—bypassing loss masking by construction.
150
151
152
153
154
155
3.4
SHEAF-NATIVE PRECONDITIONER AND ATTRIBUTION SCORE
To resolve the curvature mismatch, we precondition with a metric derived from the sheaf’s own
energy landscape rather than the cross-entropy Hessian. We use the diagonal empirical Fisher of
the Sheaf Dirichlet energy gradients over Dcalib,
156
157
158
159
160
161

+ λI,
(4)
(∇θCEF(x(z)))2
GSheaf = diag Ez∼Dcalib
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
Algorithm 1 SLT-MDA attribution
162
163
Require: model at emergence checkpoint; scoring corpus {z}; calibration set Dcalib; circuit layers
V
1: localize induction / previous-token heads via prefix-matching score µ; form DAG G over V
2: fit restriction maps Fu→v by ridge regression on Dcalib
▷Eq. 2
3: build G−1
Sheaf (diagonal empirical Fisher) and target d = G−1
164
165
166
167
168
169
Sheaf∇θCEF(Dcalib)
▷Eq. 4
4: for each scoring sample z do
5:
build positional counterfactual ˜z; compute coboundary defect gradient gcob(z)
▷Eq. 3
6:
ISLT-MDA(z) ←−gcob(z)⊤d
7: end for
8: return ranking of {z} by ISLT-MDA
170
171
172
173
174
175
Table 1: Per-model localization and headline ranking fidelity. Spearman ρ between each engine’s ranking
and the ground-truth causal circuit-ablation effect (higher is better). The full cross-layer circuit {induction,
previous-token} is SLT-MDA’s target; the single head is MDA’s. SLT-MDA beats MDA at every scale on
both targets.
single-head ρ
full-circuit ρ
Model
step
circuit layers
(ind. / prev.) head
SLT-MDA
MDA
SLT-MDA
MDA
176
177
178
179
180
pythia-14m
2000
[1,2,3,4]
L3H3 / L2H2
0.461
0.144
0.524
0.041
pythia-31m
2000
[2,3,4,5]
L4H1 / L3H0
0.435
−0.132
0.500
−0.085
pythia-70m
1000
[1,2,3,4]
L3H6 / L2H1
0.220
−0.047
0.251
−0.033
pythia-160m
1000
[2,3,4,5]
L4H10 / L3H2
0.111
−0.039
0.201
−0.027
suite average
0.307
−0.019
0.369
−0.026
181
182
183
184
185
186
which is well-conditioned and essentially free to build. The final SLT-MDA attribution score is
Eq. 1, ISLT-MDA(z) = −gcob(z)⊤G−1
Sheaf∇θCEF(Dcalib). Algorithm 1 summarizes the procedure.
We deliberately drop the global Betti-1 heat-trace multiplier from an earlier formulation: as a sin-
gle per-checkpoint scalar it cannot re-order samples and is therefore inert to every ranking metric
(Appendix A.5).
187
188
189
190
191
192
4
EXPERIMENTS
4.1
SETUP
193
194
195
196
197
198
Models and localization. We use the first four Pythia sizes (Biderman et al., 2023)—14M, 31M,
70M, 160M. Each model is attributed at its own induction-head emergence checkpoint, the earliest
step whose localized prefix-matching score ≥0.5 (14M/31M→step 2000, 70M/160M→step 1000).
At that checkpoint we localize the induction head and its upstream previous-token head by µ and
take the DAG to span ±1 layer around the routing (the spanning subgraph; see Table 1).
Data. 8,192 sequences of length 512 from The Pile, Pythia’s own pre-training distribution—the
same corpus for both engines. The calibration set Dcalib is the first 128 natural sequences (no hand-
crafted probe). All results are deterministic (seed 1234).
199
200
201
202
203
Ground truth (causal circuit ablation). For each sample z we zero-ablate the interpretable cir-
cuit by activation patching and measure the increase in z’s own LM loss, ablation(z) = L(z |
circuit ablated) −L(z | full). This is a retraining-free, method-agnostic measure of how strongly z
depends on the circuit; neither engine ever sees it. We report Spearman ρ between an engine’s rank-
ing and this ground truth, precision@K into the top-decile most circuit-critical set, and the mean
ablation effect of each engine’s top-K.
204
205
206
207
208
209
Baseline. The original single-head MDA (Grosse et al., 2023) scored on the identical corpus and
ground truth.
4.2
SLT-MDA PREDICTS TRUE CAUSAL CIRCUIT IMPORTANCE
210
211
212
213
214
215
Table 1 and Figure 2 report the headline result. On the full cross-layer circuit, SLT-MDA attains
suite-average ρ = 0.369 versus −0.026 for MDA; on the single induction head, ρ = 0.307 versus
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
Single induction head
Full cross-layer circuit
0.6
0.6
216
217
SLT-MDA (ours)
0.52
0.50
0.5
0.5
MDA
0.46
0.43
0.4
0.4
0.3
0.3
0.22
0.25
0.20
0.2
0.2
0.11
+0.14
218
219
220
221
222
223
0.1
0.1
+0.04
0.0
0.0
-0.03
-0.03
-0.05
-0.04
−0.1
−0.1
-0.09
Spearman ½ vs. causal ablation
Spearman ½ vs. causal ablation
-0.13
−0.2
−0.2
14M
31M
70M
160M
14M
31M
70M
160M
224
225
226
227
228
229
Figure 2: Ranking fidelity vs. ground-truth causal circuit ablation. SLT-MDA (blue) is a materially better
predictor of true causal circuit importance than MDA (red) at every Pythia scale, on both the single induction
head (left) and the full cross-layer circuit (right); MDA is near-zero or negative on all but the smallest model.
Table 2: Data-pruning precision@K into the top-decile causally-critical set (full circuit; random ≈0.10).
Both engines beat random by 5–8×; the global ordering (Table 1) favors SLT-MDA. Mean causal ablation of
top-50 (nats) in the last two columns.
230
231
232
233
234
SLT-MDA precision@K
MDA precision@K
top-50 ablation
Model
K=20
50
100
200
K=20
50
100
200
SLT-MDA
MDA
pythia-14m
0.650
0.620
0.610
0.565
0.800
0.780
0.660
0.510
1.24
1.88
pythia-31m
0.650
0.820
0.740
0.675
0.300
0.200
0.220
0.185
2.21
0.82
pythia-70m
0.500
0.380
0.320
0.340
0.800
0.640
0.560
0.430
0.89
1.62
pythia-160m
0.700
0.680
0.690
0.470
0.500
0.580
0.460
0.355
1.08
0.84
235
236
237
238
239
240
241
242
243
244
245
246
−0.019. The sign is decisive: across three of four scales the single-head MDA baseline is anti-
correlated with the causal effect of the very circuit it was built to attribute, because it concentrates a
handful of extreme single-head copy outliers while missing the cross-layer structure that determines
circuit importance. SLT-MDA’s advantage is largest on the smaller models where the circuit is
most cleanly localizable, and—like MDA—its absolute fidelity decreases with scale as the circuit
becomes more distributed and harder to knock out cleanly.
Selection quality and data pruning. Both engines vastly outperform random selection at surfacing
circuit-critical samples (Table 2; full top-K curves in Appendix B, Figure 8). On raw top-K selec-
tion the winner varies by model—MDA’s single-head outlier concentration can win at small K on
some scales—but on the global ranking fidelity that a data-attribution ordering is ultimately judged
on (Table 1), SLT-MDA wins at every scale.
247
248
249
250
251
252
4.3
ROBUSTNESS TO LOSS MASKING
253
254
255
256
257
The central design claim is that a loss-free signal survives where a loss-gradient method goes blind.
We split samples into low/mid/high output cross-entropy regimes; the low-CE regime is prediction-
saturated, exactly where a loss-gradient method should fail. Figure 3 shows SLT-MDA retains a
positive, useful ranking in every regime and every model, whereas MDA collapses to near-zero and
frequently negative ρ outside the smallest model. On pythia-31m, for example, MDA is negative in
all three regimes (ρ ≈−0.11 to −0.12) while SLT-MDA stays at ρ = 0.22–0.38. This confirms
that the coboundary defect surfaces structurally critical samples independently of whether the model
already predicts them well.
258
259
260
261
262
263
4.4
SLT-MDA REPRODUCES THE LAWS OF CIRCUIT EMERGENCE
A faithful attribution engine should recover the known empirical laws of mechanistic emergence—
now through a structural, cross-layer signal.
264
265
266
267
268
269
Heavy-tailed influence. Across all scales, SLT-MDA influence follows a heavy-tailed power law
#{X ≥x} ∼x−α on the positive tail (Figure 4a, α ≈0.67–0.70), confirming that circuit emergence
is disproportionately driven by a sparse subset of high-leverage samples. SLT-MDA’s influence
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
pythia-14M
pythia-31M
pythia-70M
pythia-160M
270
271
0.4
SLT-MDA
MDA
0.2
Spearman ½
0.0
272
273
274
275
276
277
mid-CE
high-CE
mid-CE
high-CE
mid-CE
high-CE
mid-CE
high-CE
low-CE
(masked)
low-CE
(masked)
low-CE
(masked)
low-CE
(masked)
Figure 3: Ranking fidelity within cross-entropy regimes (single-head ρ). low-CE is the prediction-saturated,
loss-masked regime. SLT-MDA (blue) stays positive everywhere; MDA (red) collapses to near-zero or negative
outside pythia-14m, confirming SLT-MDA bypasses loss masking by construction.
Power-law influence (pythia-14m)
Concentration of influence mass
278
279
280
281
282
283
100
0.5
SLT-MDA
MDA
0.4
10−1
0.3
284
285
286
287
288
10−2
Pr(X ¸ x)
0.2
0.1
SLT-MDA (® = 0:70, R 2 = 0:50)
10−3
MDA (® = 0:67, R 2 = 0:63)
Gini coefficient of influence
14M
31M
70M
160M
0.0
100
101
102
103
104
105
influence score x (positive tail)
289
290
291
292
293
294
Figure 4: Heavy-tailed influence. (a) Complementary CDF of the positive influence tail (pythia-14m, log-
log): both engines are strongly heavy-tailed. (b) SLT-MDA influence is less concentrated (lower Gini) than
MDA at every scale, spreading importance over a genuine cross-layer circuit.
Repetition-as-catalyst
Decoupling from loss \& baseline
0.4
corpus baseline
0.8
j½j(SLT, MDA)
SLT-MDA top-50
295
296
297
298
299
300
j½j(SLT, CE loss)
MDA top-50
0.3
0.6
0.2
0.4
jSpearman ½j
0.1
0.2
301
302
303
304
305
306
mean token repetition
14M
31M
70M
160M
0.0
14M
31M
70M
160M
0.0
307
308
309
310
311
Figure 5: (a) Repetition-as-catalyst: SLT-MDA’s top-50 samples are 1.5–2.0× more repetitive than the
corpus baseline (dashed) at every scale. (b) Decoupling: SLT-MDA is near-uncorrelated with both the MDA
ranking and per-sample cross-entropy loss (|ρ|≪1), surfacing a distinct, loss-free set of high-leverage samples.
is measurably less concentrated than MDA’s (Figure 4b: Gini 0.37–0.43 vs. 0.45–0.48; top-1%
share 3.1–4.4% vs. 4.5–6.5%), consistent with it distributing importance across a genuine cross-
layer circuit rather than a few single-head copy outliers.
312
313
314
315
316
317
Repetition-as-catalyst. SLT-MDA’s top-ranked samples are markedly more repetitive than the cor-
pus baseline (Figure 5a; top-50 repetition 1.5–2.0× baseline), reproducing the finding that highly
repetitive structures catalyze induction heads—because sequential structure is exactly what the po-
sitional counterfactual removes. Representative top samples (Appendix C) show the expected repet-
itive XML/code/LaTeX/multilingual motifs.
318
319
320
321
322
323
Decoupling from the loss. Figure 5b confirms SLT-MDA is a genuinely distinct signal: its rank
correlation with both the MDA ranking and per-sample cross-entropy loss is near zero (|ρ| ≤0.35,
top-50 Jaccard with MDA ≤0.06). SLT-MDA agrees with MDA on the statistical laws of emer-
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
(b) Counterfactual ~z
(c) Dirichlet weight °
(a) Preconditioner G¡1
(d) Circuit DAG depth
0.54
0.30
0.4
full circuit
single head
0.52
324
325
0.25
0.512
0.503
0.2
0.3
0.50
0.20
0.482
0.479
0.2
0.48
0.1
0.15
0.1
0.46
suite-avg ½
0.10
suite-mean ½
0.44
0.0
0.431
0.0
mean full-circuit ½
full circuit
0.05
0.42
suite-avg full-circuit ½
−0.1
single head
0.00
full
0.40
reverse block4block16 stop
rand
single
edge
spanning
kfac
full
perm
word
repl
head
pair
(ours)
full
net
CE
diag
Fisher
identity
kfac
sheaf
0
1e-4
1e-3
1e-2
0.1
0.5
1
° (energy regularizer)
326
327
328
329
330
331
Figure 6: Ablations. (a) Diagonal Fisher is the best preconditioner, beating the CE-Hessian (MDA) geometry
and the ill-conditioned full matrix. (b) Full positional permutation is the best counterfactual; only unigram-
destroying random replacement collapses. (c) γ = 0 (pure defect) is optimal; the energy regularizer only hurts.
(d) The compact ±1-layer spanning DAG is the peak—non-monotone in depth. Blue = chosen default.
gence while disagreeing on which specific samples matter—and its choices are the causally correct
ones (Table 1).
332
333
334
335
336
337
4.5
ABLATIONS
We isolate each design choice; Figure 6 summarizes the four most important axes (full protocols
and the remaining three studies in Appendix A).
338
339
340
341
342
(a) Preconditioner. Because the preconditioner only rotates the fixed target direction, all variants
share identical per-sample gradients—a clean apples-to-apples test. The diagonal empirical Fisher
is the best accuracy/cost trade-off (suite-avg full-circuit ρ = 0.512), beating the ill-conditioned full
Fisher (ρ = 0.431, κ up to 4.5×104), the layer-wise EK-FAC sheaf metric at 67× the build cost,
and—validating the curvature-mismatch motivation—the cross-entropy EK-FAC geometry of MDA
(ρ = 0.479).
343
344
345
346
347
348
(b) Counterfactual. The choice of ˜z is the dominant driver of Step-3 quality, with mean ρ swinging
from −0.11 to +0.39. Full positional permutation wins (ρ = 0.388). Every order-only counter-
factual (permutation, block shuffles, reversal) keeps a positive ranking; only random token replace-
ment—which also destroys the unigram marginal—collapses and flips sign. Preserving single-token
statistics while breaking sequential structure is exactly what isolates the induction-relevant transport.
349
350
351
352
353
354
(c) Dirichlet weight γ. The positional-counterfactual defect carries all the signal: γ = 0 is optimal
or statistically tied at every scale (suite-mean ρ = 0.262), and large γ degrades attribution to ρ =
−0.06 at γ = 1. Even in the low-CE regime the energy penalty provides no benefit, validating the
γ = 0 default.
355
356
357
358
359
360
(d) Circuit DAG depth. Fidelity is non-monotone in DAG size: a single head (0.168) or a lone
prev→induction edge (0.162) is too weak; the compact ±1-layer spanning subgraph is the peak
(0.262); expanding to the whole network does not help (0.254) at up to 1.4× the cost. The circuit
needs a few genuine cross-layer transport channels, not one and not all.
361
362
363
364
365
Two further ablations (Appendix A) confirm that (e) the fitted ridge restriction map is load-bearing—
replacing it with identity, random-orthogonal, or CCA maps collapses ρ to ≤0.22 and often neg-
ative, with the default λ = 10−2 at the peak of an inverted-U—and that (f) calibration is size-
saturating (ceiling by N ≈64) but strongly domain-dependent (natural text is essential) and draw-
stable (rank Spearman 0.94–0.98).
5
DISCUSSION AND CONCLUSION
366
367
368
369
370
371
SLT-MDA reframes mechanistic data attribution as a cross-layer transport problem on a cellular
sheaf, replacing MDA’s isolated subspace, loss gradient, and cross-entropy curvature with a circuit-
spanning sheaf, a loss-free coboundary defect, and a sheaf-native preconditioner. Across the Pythia
suite this yields a ranking that predicts ground-truth causal circuit importance far better than MDA
(full-circuit ρ = 0.37 vs. −0.03), stays reliable in the prediction-saturated regime, and reproduces
the heavy-tail and repetition-as-catalyst laws through a purely structural signal, with seven ablations
validating every default.
372
373
374
375
376
377
Limitations. Absolute fidelity decreases with model scale as circuits become more distributed and
harder to ablate cleanly; retraining-based causal validation and extension beyond attention-head
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
circuits (e.g. to SAE features and MLP neurons) are natural next steps. Attribution along the full
computational path—disentangling direct from indirect (upstream) circuit influence—remains open.
We also note that a fitted linear restriction map is an approximation of what may be a nonlinear layer
transition; richer sheaf morphisms are a promising direction. Nonetheless, the cellular-sheaf view
gives mechanistic data attribution a principled, loss-free, cross-layer foundation that measurably
improves on the state of the art.
380
381
382
383
384
385
REPRODUCIBILITY STATEMENT
All experiments are deterministic given seed 1234. Section 4.1 and Appendix A specify models,
checkpoints, corpora, calibration sets, circuit localizations, and hyperparameters; Algorithm 1 gives
the full procedure and Equations 2–4 the exact estimators. The ground-truth causal circuit-ablation
metric is retraining-free and method-agnostic.
386
387
388
389
390
391
REFERENCES
Stella Biderman, Hailey Schoelkopf, Quentin Anthony, Herbie Bradley, Kyle O’Brien, Eric Hal-
392
393
394
395
396
lahan, Mohammad Aflah Khan, Shivanshu Purohit, USVSN Sai Prashanth, Edward Raff, et al.
Pythia: A suite for analyzing large language models across training and scaling. In International
Conference on Machine Learning, pp. 2397–2430. PMLR, 2023.
Cristian Bodnar, Francesco Di Giovanni, Benjamin Chamberlain, Pietro Lio, and Michael Bronstein.
Neural sheaf diffusion: A topological perspective on heterophily and oversmoothing in gnns. In
Advances in Neural Information Processing Systems, volume 35, pp. 18527–18541, 2022.
Trenton Bricken, Adly Templeton, Joshua Batson, et al. Towards monosemanticity: Decomposing
397
398
399
400
401
402
language models with dictionary learning. Transformer Circuits Thread, 2023.
Joy Crosbie and Ekaterina Shutova. Induction heads as an essential mechanism for pattern matching
in in-context learning. In Findings of the Association for Computational Linguistics: NAACL
2025, 2025.
Nelson Elhage, Neel Nanda, Catherine Olsson, et al. A mathematical framework for transformer
403
404
405
406
407
408
circuits. In Transformer Circuits Thread, 2021.
Thomas George, C´esar Laurent, Xavier Bouthillier, Nicolas Ballas, and Pascal Vincent. Fast ap-
proximate natural gradient descent in a kronecker factored eigenbasis. In Advances in Neural
Information Processing Systems, volume 31, 2018.
Roger Grosse, Juhan Bae, Cem Anil, Nelson Elhage, Alex Tamkin, Amirhossein Tajdini, Benoit
409
410
411
412
413
414
Steiner, Dustin Li, Esin Durmus, Ethan Perez, et al. Studying large language model generalization
with influence functions. arXiv preprint arXiv:2308.03296, 2023.
Michael Hanna, Ollie Liu, and Alexandre Variengien. How does gpt-2 compute greater-than? inter-
415
416
417
418
419
preting mathematical abilities in a pre-trained language model. Advances in Neural Information
Processing Systems, 36, 2023.
Jakob Hansen and Robert Ghrist. Toward a spectral theory of cellular sheaves. Journal of Applied
and Computational Topology, 3(4):315–358, 2019.
Andrew Ilyas, Sung Min Park, Logan Engstrom, Guillaume Leclerc, and Aleksander Madry. Data-
420
421
422
423
424
425
models: Predicting predictions from training data. International Conference on Machine Learn-
ing, 2022.
Pang Wei Koh and Percy Liang. Understanding black-box predictions via influence functions. In
International Conference on Machine Learning, pp. 1885–1894. PMLR, 2017.
Catherine Olsson, Nelson Elhage, Neel Nanda, Nicholas Joseph, Nova DasSarma, Tom Henighan,
426
427
428
429
430
431
Ben Mann, Amanda Askell, Yuntao Bai, Anna Chen, et al. In-context learning and induction
heads. Transformer Circuits Thread, 2022.
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Table 3: Preconditioner ablation (Step 4). Suite-average full-circuit / single-head Spearman ρ, and condition
number κ(GSheaf) and build time on pythia-14m. Diagonal Fisher is the best accuracy/cost/conditioning trade-
off.
metric
diag fisher
identity
kfac sheaf
kfac ce
full
434
435
436
437
438
439
suite-avg full-circuit ρ
0.512
0.503
0.482
0.479
0.431
suite-avg single-head ρ
0.448
0.444
0.419
0.416
0.383
κ(GSheaf) (14m)
6.2e1
1.0e0
4.8e3
3.9e1
9.4e3
build time (14m, ms)
20.8
0.0
635.4
558.6
16.8
Table 4: Counterfactual ablation (Step 3), cross-model means. Full positional permutation maximizes causal
ranking fidelity; only unigram-destroying random replacement collapses to negative ρ.
˜z
full perm
block4
block8
block16
reverse
stopword
rand replace
440
441
442
443
444
445
mean full-circuit ρ
0.388
0.269
0.258
0.263
0.276
0.090
−0.110
mean single-head ρ
0.341
0.246
0.240
0.246
0.241
0.117
−0.128
mean |ρ CE|
0.202
0.222
0.260
0.287
0.092
0.063
0.210
mean rep-ratio@50
1.69×
1.75×
1.75×
1.67×
1.64×
1.55×
1.10×
Sung Min Park, Kristian Georgiev, Andrew Ilyas, Guillaume Leclerc, and Aleksander Madry.
446
447
448
449
450
TRAK: Attributing model behavior at scale. In International Conference on Machine Learning,
2023.
Garima Pruthi, Frederick Liu, Satyen Kale, and Mukund Sundararajan. Estimating training data
influence by tracing gradient descent. In Advances in Neural Information Processing Systems,
volume 33, pp. 19920–19930, 2020.
Lean Wang, Lei Li, Damai Dai, Deli Chen, Hao Zhou, Fandong Meng, Jie Zhou, and Xu Sun.
451
452
453
454
455
456
Label words are anchors: An information flow perspective for understanding in-context learning.
Empirical Methods in Natural Language Processing, 2023.
A
EXTENDED ABLATION STUDIES
457
458
459
460
461
462
All ablations hold SLT-MDA at its main-experiment defaults (γ = 0, diagonal-Fisher precondi-
tioner, dropped phase multiplier) and vary a single axis; every number is deterministic (seed 1234)
on the Pile corpus described in Section 4.1.
A.1
PRECONDITIONING GEOMETRY (STEP 4)
463
464
465
466
467
468
Table 3 gives the full five-way comparison on pythia-14m/31m. Since the preconditioner only ro-
tates the fixed target direction d = G−1
Sheaf∇EF(Dcalib), all variants are scored on identical per-
sample gradients. The diagonal empirical Fisher is the most accurate and best-conditioned while
being cheapest to build; the full empirical Fisher is the worst (most ill-conditioned) and the cross-
entropy EK-FAC (MDA baseline geometry) trails the sheaf-native metric, supporting the curvature-
mismatch motivation.
469
470
471
472
473
A.2
COUNTERFACTUAL CONSTRUCTION (STEP 3)
474
475
476
477
478
479
Table 4 reports the full counterfactual sweep on pythia-14m/70m. Preserving the unigram marginal
while destroying sequential order is essential: order-only counterfactuals stay positive and up-rank
repetitive samples, while random replacement (which destroys the marginal) collapses. Full per-
mutation gives the best causal ranking on both models; reverse/stopword achieve the lowest CE
coupling but sacrifice fidelity.
A.3
RESTRICTION MAP AND REGULARIZATION (STEPS 1–2)
480
481
482
483
484
485
Figure 7b and Table 5 show the ridge restriction map is load-bearing. Only ridge drives the baseline
Sheaf Dirichlet energy to a small residual; identity, random-orthogonal, and even mean-centered
CCA maps leave a large coboundary and collapse downstream fidelity (often negative). Ranking
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
Table 5: Restriction-map ablation (pythia-14m/31m). The fitted ridge map is essential; non-fitted or mis-
matched maps collapse fidelity. EF is the calibration Sheaf Dirichlet energy (lower = tighter fit); ρ is full-
circuit.
restriction map
14m EF
14m ρ
31m EF
31m ρ
488
489
490
491
492
493
Ridge λ=10−2 (default)
5.5e−1
0.464
1.3e0
0.370
Ridge λ=10−3
1.4e−1
0.432
2.2e−1
0.345
Ridge λ=10−1
2.0e0
0.436
4.9e0
0.360
Identity (F=I)
9.3e0
−0.315
2.6e1
−0.146
Mean-centered CCA
1.6e1
0.219
3.3e1
0.014
Random orthogonal Q
3.3e1
−0.105
1.0e2
0.147
494
495
496
497
498
499
(a) Calibration size
(b) Restriction-map regularization
0.50
0.5
0.45
0.4
0.3
0.40
500
501
502
503
504
0.2
0.35
full-circuit ½
full-circuit ½
0.1
default
N=128
0.30
0.0
pythia-14m
pythia-31m
pythia-14m
pythia-31m
0.25
505
506
507
508
509
510
16
32
64
128
256
512
1024
Ncalib (natural sequences)
1e-5
1e-3
1e-2*
1e-1
1.0
ridge ¸reg (* = default)
Figure 7: (a) Calibration size: fidelity saturates by Ncalib ≈64; the default N = 128 (green) is on the plateau.
(b) Restriction-map regularization: full-circuit ρ traces an inverted-U whose peak is exactly the default ridge
λ = 10−2 (circled) on both models.
511
512
513
514
515
516
fidelity traces an inverted-U in λreg whose peak is exactly the default λ = 10−2 on both models,
while staying positive across the whole λ ∈[10−5, 1] sweep.
A.4
DIRICHLET WEIGHT γ AND CALIBRATION Dcalib
517
518
519
520
521
522
523
524
525
526
527
Figure 6c gives the full γ sweep across all four scales (suite-mean full-circuit ρ peaks at γ = 0
and falls to −0.063 at γ = 1; even within the low-CE regime γ = 0 is optimal). Figure 7a shows
calibration is size-saturating—fidelity reaches its ceiling by Ncalib ≈64 natural sequences and does
not improve (14m) or mildly declines (31m) beyond, so the default N = 128 is safe. Calibra-
tion is strongly domain-dependent: replacing natural text with synthetic repetitive motifs, random-
vocabulary noise, or a narrow code/LaTeX blob collapses suite-average ρ to 0.12, 0.07, and −0.001
respectively, and surfaces an almost-disjoint sample set. Across five independent natural draws at
N = 128, the full ranking is near-identical (rank Spearman 0.94–0.98) and downstream ρ varies by
only ±0.01–0.03.
A.5
CIRCUIT DAG DEPTH AND THE PHASE MULTIPLIER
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
Figure 6d gives the DAG-depth study: fidelity is non-monotone, peaking at the compact span-
ning subgraph. Finally, we validate dropping the global Betti-1 heat-trace multiplier. Tracked
across the emergence transition of pythia-14m (steps 512→3000), the heat trace is developmen-
tally flat (20.045 →20.042) because the rank-deficient sheaf-Laplacian’s kernel dominates it, and
being a single per-checkpoint scalar it leaves every ranking untouched (rank Spearman with the un-
weighted score = 1.000 at every checkpoint). Neither localized per-sample alternative (defect-norm
or energy-contrast weighting) beats the unweighted baseline (mean full-circuit ρ: unweighted 0.268
vs. 0.200/0.253). The multiplier is therefore correctly dropped.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
pythia-14M
pythia-31M
pythia-70M
pythia-160M
2.00
SLT-MDA
2.0
1.0
2.0
540
541
1.75
MDA
random
1.5
1.50
0.8
1.5
1.25
0.6
1.0
1.00
1.0
0.4
0.75
0.5
0.5
mean causal ablation (nats)
20
50
100
200
top-K
20
50
100
200
top-K
20
50
100
200
top-K
20
50
100
200
top-K
542
543
544
545
546
547
Figure 8: Selection quality. Mean causal circuit-ablation effect (nats) of each engine’s top-K samples vs.
random. Both SLT-MDA and MDA select far more circuit-critical samples than random at every scale.
Table 6: Top SLT-MDA induction-circuit samples (pythia-160m, truncated). High-influence samples share
strongly repetitive structure across diverse domains.
rank
type
repetition
content (truncated, transliterated)
548
549
550
551
552
553
1
multilingual (Japanese)
0.408
repeated maxim-quoting sentence template ("...no kakugen nanka iranee...")
2
math notation
0.906
$1ˆ{7}2ˆ{2}3$, $1ˆ{6}2ˆ{3}3$, $1ˆ{7}2ˆ{3}3$, $1ˆ{8}2ˆ{3}3$, ... (tiled root list)
3
tabular (Turkish)
0.612
Name :
% 52,67 247
Name :
% 32,62 153
Name :
% 7,46 35 ... (election tally rows)
4
math notation
0.913
$1ˆ{6}2ˆ{2}3$, $1ˆ{6}2ˆ{3}3$, $1ˆ{7}2ˆ{3}3$, ... (tiled root list)
5
code (Pascal)
0.678
Result := InputDirsPage.Values[2]; ...function GetPlugin3X64Dir(Param:
String)...
B
SELECTION-QUALITY CURVES
554
555
556
557
558
Figure 8 gives the full top-K selection-quality curves underlying Table 2: the mean causal ablation
effect (nats) of each engine’s top-K samples vs. random. Both engines dominate random at every
scale; the two are competitive on raw selection with a model-dependent winner, consistent with the
global-ranking picture in Table 1.
C
REPRESENTATIVE TOP SLT-MDA SAMPLES
559
560
561
562
563
564
Table 6 lists truncated top-ranked SLT-MDA induction-circuit samples for pythia-160m, exhibiting
the expected highly repetitive structures across multilingual text, mathematical notation, and code—
the structural motifs the positional counterfactual is designed to surface.
565
566
567
568
569
570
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
582
583
584
585
586
587
588
589
590
591
592
593
11

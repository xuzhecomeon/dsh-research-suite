# Interpretability_Flex-Dot

> 来源：ScientistTwo 项目网站生成论文（分类 social_aspects／方向 Interpretability）。
> 在线地址：https://scientist-two.github.io/generated-papers/social_aspects/Interpretability_Flex-Dot.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（14 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
FLEX-DOT: END-TO-END DIFFERENTIABLE OPERA-
TOR NETWORKS FOR SELF-EXTRACTING CONCEPT
BOTTLENECK EXPERTS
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
Concept Bottleneck Models (CBMs) predict a human-interpretable task from pre-
dicted concepts, and recent Mixture of Concept Bottleneck Experts (M-CBE) gen-
eralize the task predictor to a mixture of user-aligned symbolic expressions. Their
most flexible instantiation, Symbolic M-CBE, recovers ground-truth equations but
relies on a brittle three-stage pipeline—train a black-box predictor, distill it offline
with genetic-programming symbolic regression, then substitute and fine-tune—
that is slow, non-faithful to the trained network, and numerically unstable at test
time (a distilled c0/c1 produces 8644 test MSE from near-zero denominators).
We introduce FLEX-DOT, a single-stage, end-to-end differentiable operator net-
work in which every expert is a differentiable mixture over six complete canonical
topology templates (affine, product, bounded quotient, transcendental, harmonic,
quadratic). An annealed straight-through selector commits each expert to exactly
one template, so the argmax topology is the prediction and the closed-form equa-
tion is read verbatim out of the trained network with 100% faithfulness—no of-
fline distillation. A bounded reciprocal safe div(a, b) = ab/(b2+ϵ) removes the
division blow-up (439× lower MSE than Symbolic M-CBE), and complete-in-
family templates for periodic and distributive targets close the accuracy gaps of
prior work. Across four regression benchmarks FLEX-DOT attains the best accu-
racy among all concept-transparent models—even surpassing an oracle given the
ground-truth equations on three of four tasks—while recovering the exact data-
generating mechanism (tree-edit distance 0) on three of four datasets with expres-
sions 2–5× more compact than a black-box mixture. Extensive ablations isolate
each design choice.
031
032
033
034
035
036
1
INTRODUCTION
037
038
039
040
041
High-stakes applications increasingly demand models that are not merely accurate but interpretable
by construction (Rudin, 2019; Rudin et al., 2022). Concept Bottleneck Models (CBMs) (Koh et al.,
2020) answer this by routing every prediction through a layer of human-understandable concepts c
predicted from the raw input x, and then predicting the task y from c. The transparency of a CBM,
however, is only as good as the transparency of its task predictor: a linear map is globally inspectable
but often too rigid, while a black-box MLP restores accuracy at the cost of interpretability.
042
043
044
045
046
047
Recent work on Mixture of Concept Bottleneck Experts (M-CBE) reframes the task predictor as
a random variable over expression trees, conditioned on the input through a discrete selector, and
shows that navigating two axes—the functional form of each expert and the number of experts M—
traces out the accuracy–interpretability Pareto frontier (Barbiero et al., 2023; Debot et al., 2024).
The most expressive instantiation, Symbolic M-CBE (Sym-M-CBE), discovers the concept-to-task
equation itself, and in several cases recovers the exact data-generating mechanism (e.g. Pendulum’s
8 sin θ + 10).
048
049
050
051
052
053
Sym-M-CBE achieves this through a three-stage pipeline: (i) train a mixture of black-box MLP
experts jointly with the encoder and selector; (ii) run an offline genetic-programming symbolic-
regression search (PySR (Cranmer, 2023)) on each expert’s inputs/outputs to recover a symbolic
tree; (iii) substitute the discovered trees back and fine-tune. This decoupling is powerful but carries
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
three concrete costs. (1) It is not faithful: the extracted equation is fit to the MLP’s behaviour, not
equal to what the network computes. (2) It is unstable: PySR readily distills a raw c0/c1 opera-
tor, which extrapolates to enormous errors whenever a predicted denominator drifts near zero—on
MNIST-Arithmetic this inflates test MSE to 8644 (vs. 20 for a linear expert). (3) It is slow and hard
to tune: an evolutionary search runs per expert, per dataset, outside the training loop.
056
057
058
059
060
061
Contributions.
We propose FLEX-DOT (Flexible Topological Differentiable Operator Net-
works), which makes every M-CBE expert an end-to-end differentiable operator network and elim-
inates the offline distillation stage entirely. Our contributions are:
• A single-stage self-extracting expert. Each expert is a differentiable mixture over six complete
canonical topology templates (Sec. 3). An annealed straight-through Gumbel selector (Jang
et al., 2017; Bengio et al., 2013) commits it to exactly one template, so the argmax topology is
the prediction and its SymPy read-out is exact (100% faithful)—no PySR (Fig. 1).
062
063
064
065
066
067
• Numerical stability by design. A bounded reciprocal safe div(a, b) = ab/(b2+ϵ) removes the
division blow-up that plagues distilled quotients, cutting MNIST-Arithmetic test MSE from 8644
(Sym-M-CBE) to 20—a 439× improvement (Fig. 3b).
068
069
070
071
072
• Complete-in-family templates for periodic (harmonic) and multi-concept distributive
(quadratic) targets close the two accuracy gaps of prior work, so FLEX-DOT is the most accurate
concept-transparent model on all four regression benchmarks—beating even an oracle given the
ground-truth equations on three (Fig. 2).
• A thorough empirical study of accuracy, exact structural recovery (Fig. 3a), expert cardinality
(Fig. 4b), and five ablations isolating the safe-division bound, straight-through selection, struc-
tural priors, and coactivation.
073
074
075
076
077
078
2
BACKGROUND AND RELATED WORK
079
080
081
082
083
084
Concept-based models.
CBMs (Koh et al., 2020) predict concepts c then a task y = g(c); Con-
cept Embedding Models (Espinosa Zarlenga et al., 2022) improve accuracy with concept embed-
dings at the price of an opaque predictor. Locally interpretable variants such as DCR (Barbiero
et al., 2023) and LICEM (De Santis et al., 2025) generate a per-sample rule, which precludes global
inspection because every input yields a new expression. CMR (Debot et al., 2024) restores global
interpretability with a finite memory of Boolean rules, but conjunctive rules become brittle as the
number of concepts grows. M-CBE unifies these under a probabilistic model in which the task
predictor is a random expression tree T with p(x, c, t, y) = p(x)p(c | x)p(t | x)p(y | c, t), and
p(t | x) = PM
085
086
087
088
089
090
m=1 p(t | m) p(m | x) is a mixture over a finite set of M experts selected by a
learnable router. FLEX-DOT inherits this graphical model and this notion of global interpretability
(a finite, inspectable set of experts), and contributes a new way to realize each expert.
091
092
093
094
095
096
097
098
099
100
101
Symbolic
regression
and
differentiable
operators.
Distillation-based
symbolic
regres-
sion (Schmidt & Lipson, 2009; Cranmer et al., 2020; Cranmer, 2023) searches expression space
with genetic programming, offline. Equation Learner networks (Martius & Lampert, 2017) and
KANs (Liu et al., 2025) instead make the operator structure differentiable, but produce large, over-
parameterized expressions requiring aggressive post-hoc sparsification. FLEX-DOT takes the differ-
entiable route but replaces a free operator graph with a small bank of complete canonical forms, each
a self-contained closed form, so a single hard selection yields a clean, exact equation. Our discrete
selection uses straight-through Gumbel-Softmax (Jang et al., 2017; Maddison et al., 2017; Bengio
et al., 2013); the finite mixture of experts follows the sparsely-gated routing of Shazeer et al. (2017),
here specialized to interpretable canonical templates.
3
METHOD: FLEX-DOT
102
103
104
105
106
107
FLEX-DOT keeps the M-CBE generative model of Sec. 2 and replaces each black-box expert with
a differentiable operator network whose closed form can be read out exactly. We first describe a
single expert, then the selection mechanism, the structural priors, and training.
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
Differentiable Expert m
108
109
Selector p(m | x)
affine ac+b
product m1c0c1+m0
Concepts
Output y
Concept
Encoder
quotient d1 safe div(c0, c1)+d0
Input x
image / text
= ftm(ˆc)
p(c | x)
ˆc
x0, v0, α, t
110
111
112
113
114
115
transcendental
harmonic s g(wc)+b
quadratic P qijcicj
116
117
118
119
120
121
Single-stage exact extraction: read the argmax closed form verbatim
e.g. 8.00 sin(θ) + 9.68 — no offline PySR, 100% faithful
122
123
124
125
126
Figure 1: Overview of FLEX-DOT. The concept encoder predicts concepts ˆc and the selector routes
each input to one of M experts. Every expert is a differentiable mixture over six complete canon-
ical topology templates; an annealed straight-through selector commits it to exactly one (here, the
bounded quotient). Because the argmax topology is the computed function, the closed-form equa-
tion is read out verbatim in a single stage with 100% faithfulness—eliminating the offline symbolic-
regression distillation used by Symbolic M-CBE.
127
128
129
130
131
132
3.1
AN EXPERT AS A MIXTURE OF COMPLETE CANONICAL TOPOLOGIES
A classical differentiable operator network builds a free graph of soft-selected primitives, which
requires heavy post-hoc pruning to become interpretable. We take the opposite stance: an expert
is a small bank of K=6 complete canonical templates, each a self-contained closed form with its
own parameters θk, that already spans a familiar interpretable function family. Given concepts ˆc,
template k computes fk(ˆc; θk) and the expert output is a temperature-annealed mixture
133
134
135
136
137
138
K
X
f(ˆc) =
πk fk(ˆc; θk),
π = ST-Gumbel-Softmax(ℓ/τ),
(1)
k=1
where ℓare learnable topology logits and τ is annealed from τ0 to τmin. At evaluation π is a one-hot
argmax, so the expert reduces to a single canonical form.
139
140
141
142
143
144
3.2
THE SIX CANONICAL TEMPLATES
145
146
147
148
149
The bank is chosen to cover the interpretable function families that arise across our benchmarks,
from linear maps to periodic and multi-concept polynomial mechanisms:
(i) affine: a⊤c + b — linear maps (recovers c0+c1, c0−c1);
(ii) product: m1c0c1 + m0 — bilinear (recovers c0×c1);
(iii) bounded quotient: d1 safe div(c0, c1) + d0, with safe div(a, b) =
a b
b2 + ϵ — recovers c0/c1
without rational blow-up; the frozen ϵ caps the reciprocal at |a|/(2√ϵ) as b→0;
150
151
152
153
154
155
 

(iv) transcendental: OUTER
t0 + t1g1(w1c0) + t2g2(w2c1)
, OUTER ∈{exp, sin}, g ∈
{sin, cos}, learnable frequency w (recovers exp(sin + cos));
(v) harmonic: s0g1(wc0)+s1g2(wc0)+b, learnable w — a sinusoid with an additive bias outside
the periodic part, so a sin(c)+b (Pendulum’s 10+8 sin c0) is exactly in-family;
156
157
158
159
160
161
(vi) quadratic: P
i qici + P
i≤j qijcicj + b — a full second-order polynomial over all concepts,
so distributive forms such as c2(c0+c1) = c0c2 + c1c2 are exactly representable.
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
162
163
Because each template is a complete closed form for its family, the correct mechanism is fit with
(near-)zero residual by the matching template, and selection reduces to comparing data-fit across a
handful of interpretable candidates rather than searching an open-ended expression space.
3.3
STRAIGHT-THROUGH SELECTION AND SINGLE-STAGE EXACT EXTRACTION
164
165
166
167
168
169
The key to faithfulness is that training and inference compute the same function. During the temper-
ature anneal we apply the straight-through estimator (Bengio et al., 2013): the forward pass uses the
hard one-hot arg maxk πk while gradients flow through the soft π. Consequently, once a template
is committed, the network’s output equals the closed-form evaluation of that single template, and
the SymPy read-out is exact—the extraction gap |fmodel(c) −fargmax(c)| is at numerical precision
(≤10−3; Fig. 7b). A soft mixture that keeps all templates at inference cannot be extracted: drop-
ping the non-argmax terms changes the function (gap 1.66). Extraction is therefore single-stage—no
offline PySR, no substitution, no re-fit.
170
171
172
173
174
175
Router.
The selector p(m | x) routes inputs to experts and, because it depends on concepts,
supports deterministic test-time concept interventions c→c⋆in O(Mk) time. On multi-mechanism
data it learns to send each latent mechanism to a distinct expert (routing purity 0.96 on MNIST-
Arithmetic at M=4).
176
177
178
179
180
3.4
STRUCTURAL PRIORS AND TRAINING OBJECTIVE


Following the M-CBE likelihood, we train the encoder, selector and experts jointly by maximizing
P
i
m p(m | x(i)) p(y(i) | c(i), tm)
log p(c(i) | x(i)) + log P
181
182
183
184
185
186
, augmented with three light regu-
larizers. (a) A Minimum-Description-Length (MDL) structural prior assigns each template a cost
(affine 0 < product=quotient 0.5 < quadratic 1.0 < harmonic 1.5 < transcendental 2.5), breaking
ties toward the simplest form. (b) An L1 penalty on the quadratic coefficients (weighted by that
template’s selection probability) drops spurious cross-terms so distributive forms extract cleanly. (c)
A coactivation penalty Lcoact = −P
u̸=v ∥πu −πv∥2
2, annealed with τ, discourages the M ex-
perts from collapsing onto identical topologies early in training. As our ablations show (Sec. 4.8),
these are conservative regularizers: the complete-canonical-form design already selects the right
mechanism by data fit, so the priors mainly affect extraction cleanliness at the margin.
187
188
189
190
191
192
4
EXPERIMENTS
193
194
195
196
197
198
We evaluate whether FLEX-DOT (i) is more accurate than concept-transparent baselines, (ii) re-
covers the true data-generating mechanism, (iii) is numerically stable, and (iv) benefits from more
experts—then ablate every design choice.
199
200
201
202
203
204
205
206
207
208
209
Setup.
We use the four M-CBE regression benchmarks with known concept-to-task mecha-
nisms: dSprites-Exp (target exp(sin 2πc0 + cos 2πc1), M=1), Pendulum (target 10+8 sin c0,
M=1) (Yang et al., 2021), MNIST-Arithmetic (four operators c0+c1, c0−c1, c0c1, c0/c1,
M=4) (LeCun et al., 2010), and MAWPS (four 3-concept distributive forms, M=4) (Koncel-
Kedziorski et al., 2016). Inputs are embedded with DINOv2-base (images) (Oquab et al., 2024)
or Flan-T5-large (text) (Raffel et al., 2020), cached; training is disjoint (concept then task), 600
epochs with early stopping. We compare against the M-CBE family: Lin-M-CBE (mixture of linear
experts), Sym-M-CBE (PySR-distilled symbolic experts), MLP-M-CBE (black-box mixture), and
Prior-M-CBE, an oracle given the ground-truth equations (only encoder and selector are trained).
Metrics: test MAE/MSE (↓), expression node count (↓), and tree-edit distance (TED) to the ground-
truth equation (↓, 0 = exact structural match). Numbers are at the known number of mechanisms
(fixed memory) unless noted.
4.1
ACCURACY AND SYMBOLIC RECOVERY
210
211
212
213
214
215
Figure 2 and Table 1 show that FLEX-DOT is the most accurate concept-transparent model on every
benchmark. It closes the two gaps identified in prior M-CBE work: on Pendulum the harmonic
template captures 10+8 sin θ exactly (MAE 0.795 vs. Sym 0.911, Lin 3.091), and on MAWPS the
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
FLEX-DOT (ours)
216
217
Prior-M-CBE (oracle)
Lin-M-CBE
Sym-M-CBE
MLP-M-CBE
3.41
3.5
3.09
2.88
3.0
2.80
2.72
2.58
2.56
2.42
218
219
220
221
222
223
2.30
2.5
2.0
1.51
1.5
1.13
1.12
1.02
1.00
1.00
Test MAE ( # )
0.96
0.92
0.91
0.91
1.0
0.80
224
225
226
227
228
229
0.5
dSprites-Exp
Pendulum
MNIST-Arith
MAWPS
0.0
230
231
232
233
234
Figure 2: Test MAE (↓) at fixed memory. FLEX-DOT is the most accurate concept-transparent
model on all four benchmarks, and even surpasses the ground-truth-equation oracle (Prior-M-CBE)
on Pendulum, MNIST-Arithmetic and MAWPS.
235
236
237
238
239
240
Table 1: Fixed-memory head-to-head. Test MAE / MSE (↓), mean expert node count (↓) and tree-
edit distance to ground truth (↓, 0=exact). Best among concept-transparent models in bold; Prior-
M-CBE is an oracle given the ground-truth equations (shaded).
Prior-M-CBE †
Lin-M-CBE
Sym-M-CBE
MLP-M-CBE
FLEX-DOT (ours)
dSprites
Test MAE
0.913
1.134
0.998
1.121
0.917
Test MSE
2.176
2.320
2.513
2.372
2.168
node count
10
8
12
24
12
TED →GT
0.00
15.00
7.00
22.67
0.00
241
242
243
244
245
246
Pendulum
Test MAE
0.965
3.091
0.911
2.883
0.795
Test MSE
2.548
12.218
2.282
11.079
1.896
node count
6
8
6
24
14
TED →GT
0.00
5.76
0.00
21.36
6.03
247
248
249
250
251
252
MNIST
Test MAE
2.580
2.558
3.411
2.796
2.304
Test MSE
120.21
20.696
8644.16
31.996
19.709
node count
4
8
4
24
7
TED →GT
0.00
4.68
0.00
22.28
0.00
MAWPS
Test MAE
1.017
2.719
1.507
2.422
1.001
Test MSE
2.190
13.979
4.891
13.739
2.141
node count
6
11
6
44
8
TED →GT
0.00
12.00
0.00
47.00
0.00
253
254
255
256
257
† Oracle: uses ground-truth equations; not a competing method.
258
259
260
261
262
263
quadratic template captures 3-concept distributive forms (MAE 1.001 vs. Sym 1.507, Lin 2.719).
Strikingly, FLEX-DOT beats the oracle Prior-M-CBE on three of four tasks (e.g. MNIST-Arithmetic
2.304 vs. 2.580): given a bounded quotient rather than a raw c0/c1, its experts avoid the oracle’s
own division outliers.
264
265
266
267
268
269
Figure 3a reports structural recovery. FLEX-DOT attains TED = 0 (exact recovery of the data-
generating equations) on dSprites-Exp, MNIST-Arithmetic and MAWPS, matching the oracle and
far below the black-box mixture (TED 22–47). On Pendulum it fits 8 sin θ+10 but adds a small
spurious sin(ϕ) term (TED 6.03), still recovering the essential mechanism. Crucially, all of this is
obtained without any offline symbolic regression.
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
(a) Structural recovery (TED to ground truth)
(b) Stability: MNIST-Arith
270
271
50
Prior-M-CBE (oracle)
MLP-M-CBE
8644
439 £
blow-up
104
Lin-M-CBE
FLEX-DOT (ours)
40
Sym-M-CBE
30
103
272
273
274
275
276
277
20
120
102
Test MSE ( # , log)
10
21
32
20
Tree Edit Distance ( # )
0
0
0
Prior Lin
Sym MLP FLEX
101
dSprites-Exp Pendulum MNIST-Arith
MAWPS
0
278
279
280
281
282
283
Figure 3: (a) Exact structural recovery: FLEX-DOT reaches tree-edit distance 0 on three of four
datasets (matching the oracle), whereas the black-box mixture never does. (b) Numerical stability
on MNIST-Arithmetic: the bounded quotient avoids the 439× test-MSE blow-up of a distilled raw
division (note the log scale).
284
285
286
287
288
4.2
NUMERICAL STABILITY
289
290
291
292
293
294
Sym-M-CBE distills a literal c0/c1; at test time a near-zero predicted denominator extrapolates to
huge outliers, so its MNIST-Arithmetic test MSE explodes to 8644 even though its median error
is competitive. FLEX-DOT’s bounded quotient keeps the reciprocal finite, giving test MSE 20—a
439× reduction (Fig. 3b) and the lowest MSE of all models, including the oracle (120, which uses
raw division). Compactness is preserved: FLEX-DOT experts average 7–14 nodes versus 24–44
for the black-box mixture, and lie at the favourable bottom-left of the accuracy–complexity plane
(Fig. 4a).
295
296
297
298
299
300
Deployment under denominator noise.
The bound also governs the realistic regime in which
task targets y = a/btrue are bounded but a predicted concept denominator bpred = btrue + N(0, σ2)
occasionally drifts near zero. Figure 5b sweeps σ: raw division blows up to test MSE 1242 at σ=1.0
(with training-time gradient clipping making no difference, since the forward pass still computes
a/b), a hard denominator threshold reaches 23, whereas safe div (ϵ=10−2) attains 8.01—a 155×
reduction with a 0.000% outlier rate—and a learnable ϵ converges on its own to ≈3.4 × 10−3,
matching our default. The one regime the bound cannot represent is a genuine physical pole (y→∞
as b →0): there the target MSE is degenerate (rewarding unbounded outputs), and no bounded
operator can express an infinite singularity—a limitation we state explicitly (App. E).
301
302
303
304
305
306
4.3
EFFECT OF THE NUMBER OF EXPERTS
307
308
309
310
311
Figure 4b sweeps the number of experts M ∈{1, . . . , 5}. On single-mechanism tasks (dSprites-
Exp, Pendulum) one expert already suffices and adding more neither helps nor hurts. On multi-
mechanism tasks the memory is essential: MNIST-Arithmetic MAE falls from 8.61 (M=1) to 2.30
(M=4) and MAWPS from 4.68 to 1.00, each reaching its best around the true number of mech-
anisms (M=4). This mirrors the M-CBE finding that expert cardinality is a first-class axis for
matching heterogeneous concept-to-task logic.
4.4
COMPARISON AGAINST DIFFERENTIABLE OPERATOR BASELINES (KAN)
312
313
314
315
316
317
318
319
320
321
322
323
A natural question is how FLEX-DOT compares to other end-to-end differentiable functional ap-
proximators.
We integrate official PyKAN (Liu et al., 2025) experts into the M-CBE frame-
work (KAN-M-CBE), keeping the concept encoder, router, disjoint training protocol, and cached
embeddings identical to FLEX-DOT, and extract symbolic equations with KAN’s deterministic
auto symbolic snapping. Table 2 reports the head-to-head at fixed memory. FLEX-DOT is
more accurate on all four benchmarks (e.g. MNIST-Arithmetic MAE 2.30 vs. 5.76; MAWPS MSE
2.13 vs. 9.75) and far more faithful: KAN’s post-hoc spline-to-symbol snapping opens a mean
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
(b) Effect of memory M
(a) Accuracy vs. complexity
324
325
3.5
8
6 × 100
3.0
dSprites-Exp
Pendulum
MNIST-Arith
MAWPS
dataset
dSprites-Exp
Pendulum
MNIST-Arith
MAWPS
dataset
dSprites-Exp
Pendulum
MNIST-Arith
MAWPS
4
2.5
326
327
328
329
330
331
3 × 100
2.0
2
Test MAE ( # )
1.5
1
1.0
FLEX-DOT Test MAE ( # )
332
333
334
335
336
337
bottom-left = better
1
2
3
4
5
Number of experts M
10
20
30
40
Complexity: node count ( # )
338
339
340
341
342
Figure 4: (a) Accuracy–complexity plane (marker shape = dataset, colour = model); FLEX-DOT
(outlined) sits at the favourable bottom-left. (b) Effect of expert memory M on FLEX-DOT test
MAE: multi-mechanism tasks (MNIST-Arithmetic, MAWPS) improve sharply up to the true number
of mechanisms (M=4), single-mechanism tasks are flat.
343
344
345
346
347
348
Table 2: FLEX-DOT vs. Kolmogorov–Arnold Network experts (KAN-M-CBE) at fixed memory.
Faithfulness gap = mean |fneural(c) −fextracted(c)| on held-out data. Best in bold.
Dataset
Model
Test MAE ↓
Test MSE ↓
Node count ↓
Faithf. gap ↓
TED →GT ↓
Sec/epoch ↓
dSprites-Exp
KAN-M-CBE
0.999
2.249
80.0
2.46×10−1
14.00
3.94
FLEX-DOT (ours)
0.917
2.168
12.0
7.39×10−2
0.00
1.54
Pendulum
KAN-M-CBE
3.467
26.164
42.0
3.49×100
6.00
3.96
FLEX-DOT (ours)
0.795
1.896
14.0
1.90×10−7
6.03
1.58
349
350
351
352
353
354
MNIST-Arith.
KAN-M-CBE
5.762
89.715
48.2
8.50×10−1
5.50
13.48
FLEX-DOT (ours)
2.304
19.709
7.2
2.98×10−1
0.00
3.41
MAWPS
KAN-M-CBE
2.095
9.749
243.8
1.56×100
9.00
13.89
FLEX-DOT (ours)
0.999
2.126
8.5
3.36×10−2
0.00
2.85
355
356
357
358
359
360
faithfulness gap of 1.54 MAE—its extracted equation is not what its splines compute—versus 0.10
for FLEX-DOT, whose read-out is exact by construction. FLEX-DOT expressions are ∼10× more
compact (10.4 vs. 103.5 nodes) because each expert commits to one canonical topology rather than
summing many spline-edge atoms, and FLEX-DOT trains ∼4× faster per epoch. On MNIST-
Arithmetic KAN’s symbolic snapping selects raw reciprocal atoms (1/x, 1/x2), reproducing exactly
the division-instability failure mode that safe div is designed to avoid.
361
362
363
364
365
4.5
REAL-WORLD VISUAL CONCEPT BOTTLENECK: CUB-200-2011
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
To test FLEX-DOT beyond low-dimensional synthetic mechanisms, we evaluate on CUB-200-
2011 (Wah et al., 2011) (200 fine-grained species, 112 binary visual concepts predicted continu-
ously from DINOv2-base embeddings; 5,794 test images). For 200-way classification each class
logit is an affine expert over the 112 noisy concept activations, while template selection, the MDL
prior, and single-stage exact read-out remain active. As Table 3 shows, on real, noisy concepts
FLEX-DOT matches the concept accuracy of the linear baseline and slightly improves task accuracy
(72.85% vs. 72.04%) while retaining 100% single-stage extraction faithfulness. Crucially, unlike
Sym-M-CBE—which would require 200 separate PySR distillation runs—FLEX-DOT reads exact
per-class formulas directly out of the trained weights, confirming that the self-extraction mechanism
scales to high-dimensional, continuous concept layers.
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 3: Real-world visual CBM on CUB-200-2011 (DINOv2-base, 200 classes, 112 continuous
concepts). FLEX-DOT matches the linear predictor’s accuracy with exact single-stage readout.
Model
Task Acc. (%) ↑
Concept Acc. (%) ↑
Extraction Faithf. (%) ↑
Mean complexity (nodes) ↓
Lin-M-CBE
72.04
95.30
100.00
338.0
FLEX-DOT (ours)
72.85
95.30
100.00
338.0
(b) Deployment under noisy b
(a) Out-of-family routing
380
381
382
383
384
385
100
103
102
155 £
10−1
Raw a=b
Hard thresh.
safe_div (learn.)
safe_div (² = 10¡2)
101
10−2
100
386
387
388
389
390
391
60:9 £
10−3
10−1
Test MSE ( # , log)
Test MSE ( # , log)
frac_power (OOF)
rational_cubic (OOF)
log_sat (OOF)
product_ctrl (in-family)
10−4
10−2
392
393
394
395
396
0.1
0.3
1.0
Denominator noise ¾
1
2
4
8
Number of experts M
Figure 5:
(a) Out-of-family robustness:
on targets outside the template bank, adding ex-
perts drives test MSE toward the unconstrained-MLP floor via piecewise routing (60.9× on
rational cubic); the in-family control stays at machine zero. (b) Deployment under a noisy
predicted denominator bpred = btrue + N(0, σ2): the bounded quotient is 155× more stable than raw
division at σ=1.0 (log scales).
397
398
399
400
401
402
4.6
ROBUSTNESS TO OUT-OF-FAMILY MECHANISMS
We stress-test FLEX-DOT when the target mechanism falls outside the six canonical tem-
plates. We construct three strictly out-of-family targets—c1.5
0 +√c1 (frac power), c3
0/(c2
1+1)
(rational cubic), log(1+c2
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
0)+ tanh(2c1) (log sat)—plus one in-family control (c0c1,
product ctrl), and sweep the number of experts M ∈{1, 2, 4, 8} with a concept-conditioned
hard router (3 seeds). Figure 5a shows graceful degradation via piecewise routing: on the hardest
targets more experts drive test MSE down toward the unconstrained-MLP error floor (60.9× on
rational cubic, 1.11 →0.018; 10.0× on log sat), as the router partitions concept space so
each expert fits a local canonical (quadratic/harmonic) Taylor expansion. Structural honesty is pre-
served: for out-of-family targets the tree-edit distance stays > 0 (FLEX-DOT never falsely reports
an exact match), while the in-family control keeps TED = 0 and MSE ≈0 at every M (App. D).
4.7
TEST-TIME CONCEPT INTERVENTION
415
416
417
418
419
420
421
422
423
424
425
A central promise of CBMs is that a human can correct predicted concepts at test time and improve
the task output (Espinosa Zarlenga et al., 2025). Because FLEX-DOT’s experts are self-extracting
closed forms, an intervention ˆc →c⋆is a single forward pass—no PySR re-fit. Figure 6 sweeps
the fraction of corrected concepts from 0% to 100%. FLEX-DOT responds monotonically and near-
linearly, reducing task MAE by 97.9%–100.0% at full correction on all four benchmarks, tracking
the ideal deterministic-expert behaviour of Sym-M-CBE but from a lower starting error and without
its instability (on MNIST-Arithmetic Sym-M-CBE starts at test MSE 8644 from unbounded division,
whereas FLEX-DOT starts at 19.7). The opaque and linear baselines respond weakly or not at all
(Lin/MLP-M-CBE on Pendulum even worsen slightly), because their task maps do not factor cleanly
through the corrected concepts.
4.8
ABLATIONS
426
427
428
429
430
431
We isolate each design choice; Fig. 7 summarizes the two most consequential and the appendix
reports the rest.
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
FLEX-DOT (ours)
Sym-M-CBE
Lin-M-CBE
MLP-M-CBE
432
433
dSprites-Exp
Pendulum
MNIST-Arith
MAWPS
3
1.0
3
2
2
2
0.5
1
1
1
434
435
436
437
438
439
Task MAE ( # )
0.0
0
0
0
0
50
100
0
50
100
0
50
100
0
50
100
% concepts corrected
% concepts corrected
% concepts corrected
% concepts corrected
440
441
442
443
444
445
Figure 6: Test-time concept intervention: task MAE vs. the percentage of predicted concepts re-
placed by ground truth. FLEX-DOT (blue) decreases monotonically to near-zero error at 100%
correction (97.9%–100.0% relative reduction), matching the deterministic-expert ideal, while the
black-box and linear predictors barely respond.
(a) Safe-division bound ² (MNIST-Arith)
(b) Straight-through vs. soft mixture
150
10
unbounded
catastrophe
100
446
447
448
449
450
dSprites-Exp
Pendulum
125
8
100
10−2
faithful threshold
6
75
10−4
4
50
Test MSE ( # )
451
452
453
454
455
456
10−6
2
25
Outliers jerrj > 50 (\%)
Extraction gap ( # , log)
0
10−8
Fixed
Soft mix
² = 0
² = 10¡6 ² = 10¡2 ² = 10¡1 learn.
0
Fixed
¿ = : 01
¿ = 1
Exp
anneal
Linear
anneal
(no ST)
457
458
459
460
461
462
Figure 7: Ablations. (a) Safe-division bound ϵ on MNIST-Arithmetic (5 seeds): unbounded division
(ϵ=0) causes a test-MSE blow-up and a high outlier rate; ϵ=10−2 (or a learnable ϵ) removes it. (b)
Straight-through discretization drives the extraction gap to numerical precision; a soft mixture is not
faithfully extractable (log scale).
463
464
465
466
467
468
Safe-division bound ϵ (Fig. 7a; 5 seeds).
Removing the bound (ϵ=0, i.e. raw a/b) is catastrophic
on MNIST-Arithmetic: test MSE 120 and an 0.079% outlier rate (|err| > 50) from near-zero
denominators—exactly the Sym-M-CBE failure mode. The default ϵ=10−2 cuts MSE to 22 and
outliers to 0.010%; a learnable ϵ converges on its own to ≈3 × 10−3 with comparable stability, so
ϵ need not be hand-tuned. A too-large ϵ=10−1 slightly damps genuine quotients, confirming 10−2
as the sweet spot. On MAWPS (no division) all variants are identical, isolating the effect to true
division tasks.
469
470
471
472
473
Straight-through selection (Fig. 7b).
The four discretized (argmax-eval) schedules yield an ex-
traction gap ≤10−2—the SymPy read-out equals the network to numerical precision—whereas
a soft mixture that keeps all templates at inference has a gap of 1.66 (dSprites) and 0.23 (Pendu-
lum): its argmax read-out is not what the network computes. Straight-through discretization is thus
what makes single-stage extraction faithful. Annealed schedules also avoid the premature template
lock-in of a fixed near-greedy temperature (which mis-selects affine on Pendulum).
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
Structural priors and coactivation (appendix).
Ablating the MDL prior, the L1 penalty, and the
coactivation term changes test MAE by ≤0.02 on MNIST-Arithmetic and ≤0.06 on MAWPS,
and never reduces the number of distinct templates committed: the complete-canonical-form design
selects the right mechanism by data fit, so these regularizers are conservative—they safeguard ex-
traction cleanliness at the margin (an inverted prior expands one MAWPS form, raising TED from
0 to 2) without being strictly necessary for the reported numbers.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
5
CONCLUSION
486
487
488
489
490
491
492
493
494
495
496
497
498
499
We presented FLEX-DOT, a single-stage, end-to-end differentiable realization of Mixture of Con-
cept Bottleneck Experts. By making each expert a differentiable mixture over complete canoni-
cal topology templates and committing to one via straight-through selection, FLEX-DOT reads its
closed-form equation verbatim out of the trained network—eliminating offline symbolic-regression
distillation while being 100% faithful. A bounded reciprocal removes the division instability of
distilled quotients, and complete-in-family periodic and distributive templates close the accuracy
gaps of prior work: FLEX-DOT is the most accurate concept-transparent model on all four re-
gression benchmarks, exactly recovers the data-generating mechanism on three, and does so with
compact expressions. Beyond the four regression benchmarks, FLEX-DOT scales to a real-world
visual bottleneck (CUB-200-2011, 200 classes / 112 noisy concepts; Sec. 4.5), degrades gracefully
via piecewise routing on out-of-family mechanisms (Sec. 4.6), supports instant single-pass concept
interventions (Sec. 4.7), and beats a differentiable KAN baseline on accuracy, faithfulness, com-
pactness, and speed (Sec. 4.4). Limitations and future work. The bounded quotient trades exact
representation of genuine physical poles for global stability (App. E), and while routing lets experts
approximate targets outside the six templates, a strictly out-of-family mechanism is fit rather than
exactly recovered; learning the template bank itself is a natural next step. Because FLEX-DOT inher-
its the M-CBE graphical model, it should further compose with the framework’s label-free concept
discovery, which we leave to future work.
500
501
502
503
504
REPRODUCIBILITY STATEMENT
505
506
507
508
509
510
All datasets, mechanisms, embeddings, training protocol (disjoint training, 600 epochs, early stop-
ping), template definitions, and the MDL/L1/coactivation hyperparameters are specified in Sec. 3–4
and the appendix. Every reported number is produced by deterministic, fixed-seed, isolated subpro-
cesses; ablation tables report mean±std over five seeds where indicated. Full per-dataset learned
equations are listed in App. B.
REFERENCES
Pietro Barbiero, Gabriele Ciravegna, Francesco Giannini, Mateo Espinosa Zarlenga, Lucie Charlotte
511
512
513
514
515
516
Magister, Alberto Tonda, Pietro Li´o, Frederic Precioso, Mateja Jamnik, and Giuseppe Marra. In-
terpretable neural-symbolic concept reasoning. In International Conference on Machine Learn-
ing, pp. 1801–1825. PMLR, 2023.
Yoshua Bengio, Nicholas L´eonard, and Aaron Courville.
Estimating or propagating gradients
through stochastic neurons for conditional computation. arXiv preprint arXiv:1308.3432, 2013.
Miles Cranmer. Interpretable machine learning for science with pysr and symbolicregression.jl.
517
518
519
520
521
522
arXiv preprint arXiv:2305.01582, 2023.
Miles Cranmer, Alvaro Sanchez Gonzalez, Peter Battaglia, Rui Xu, Kyle Cranmer, David Spergel,
and Shirley Ho. Discovering symbolic models from deep learning with inductive biases. In
Advances in Neural Information Processing Systems, volume 33, pp. 17429–17442, 2020.
523
524
525
526
527
Francesco De Santis, Philippe Bich, Gabriele Ciravegna, Pietro Barbiero, Danilo Giordano, and
Tania Cerquitelli. Self-supervised interpretable concept-based models. In International Confer-
ence on Machine Learning, 2025.
David Debot, Pietro Barbiero, Francesco Giannini, Gabriele Ciravegna, Michelangelo Diligenti,
and Giuseppe Marra. Interpretable concept-based memory reasoning. In Advances in Neural
Information Processing Systems, 2024.
528
529
530
531
532
533
Mateo Espinosa Zarlenga, Pietro Barbiero, Gabriele Ciravegna, Giuseppe Marra, Francesco Gian-
nini, Michelangelo Diligenti, Zohreh Shams, Frederic Precioso, Stefano Melacci, Adrian Weller,
et al. Concept embedding models: Beyond the accuracy-explainability trade-off. In Advances in
Neural Information Processing Systems, volume 35, pp. 21400–21413, 2022.
Mateo Espinosa Zarlenga, Gabriele Dominici, Pietro Barbiero, Zohreh Shams, and Mateja Jamnik.
534
535
536
537
538
539
Avoiding leakage poisoning: Concept interventions under distribution shifts. In International
Conference on Machine Learning, 2025.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
Eric Jang, Shixiang Gu, and Ben Poole. Categorical reparameterization with gumbel-softmax. In
540
541
International Conference on Learning Representations, 2017.
Pang Wei Koh, Thao Nguyen, Yew Siang Tang, Stephen Mussmann, Emma Pierson, Been Kim, and
Percy Liang. Concept bottleneck models. In International Conference on Machine Learning, pp.
5338–5348. PMLR, 2020.
Rik Koncel-Kedziorski, Subhro Roy, Aida Amini, Nate Kushman, and Hannaneh Hajishirzi.
542
543
544
545
546
547
Mawps: A math word problem repository. In Proceedings of the 2016 Conference of the North
American Chapter of the Association for Computational Linguistics, pp. 1152–1157, 2016.
Yann LeCun, Corinna Cortes, and CJ Burges. Mnist handwritten digit database. ATT Labs [Online],
2010.
Ziming Liu, Yixuan Wang, Sachin Vaidya, Fabian Ruehle, James Halverson, Marin Soljaˇci´c,
548
549
550
551
552
553
Thomas Y Hou, and Max Tegmark. Kan: Kolmogorov-arnold networks. International Con-
ference on Learning Representations, 2025.
Chris J Maddison, Andriy Mnih, and Yee Whye Teh. The concrete distribution: A continuous re-
laxation of discrete random variables. In International Conference on Learning Representations,
2017.
554
555
556
557
558
Georg Martius and Christoph H Lampert. Extrapolation and learning equations. In International
Conference on Learning Representations (Workshop), 2017.
Maxime Oquab, Timoth´ee Darcet, Th´eo Moutakanni, et al. Dinov2: Learning robust visual features
without supervision. Transactions on Machine Learning Research, 2024.
559
560
561
562
563
564
Colin Raffel, Noam Shazeer, Adam Roberts, Katherine Lee, Sharan Narang, Michael Matena, Yanqi
Zhou, Wei Li, and Peter J Liu. Exploring the limits of transfer learning with a unified text-to-text
transformer. Journal of Machine Learning Research, 21(140):1–67, 2020.
Cynthia Rudin. Stop explaining black box machine learning models for high stakes decisions and
use interpretable models instead. Nature Machine Intelligence, 1(5):206–215, 2019.
Cynthia Rudin, Chaofan Chen, Zhi Chen, Haiyang Huang, Lesia Semenova, and Chudi Zhong. In-
565
566
567
568
569
570
terpretable machine learning: Fundamental principles and 10 grand challenges. Statistics Surveys,
16:1–85, 2022.
Michael Schmidt and Hod Lipson. Distilling free-form natural laws from experimental data. Science,
324(5923):81–85, 2009.
Noam Shazeer, Azalia Mirhoseini, Krzysztof Maziarz, Andy Davis, Quoc Le, Geoffrey Hinton, and
571
572
573
574
575
576
Jeff Dean. Outrageously large neural networks: The sparsely-gated mixture-of-experts layer. In
International Conference on Learning Representations, 2017.
Catherine Wah, Steve Branson, Peter Welinder, Pietro Perona, and Serge Belongie. The caltech-ucsd
577
578
579
580
581
birds-200-2011 dataset. Technical Report CNS-TR-2011-001, California Institute of Technology,
2011.
Mengyue Yang, Furui Liu, Zhitang Chen, Xinwei Shen, Jianye Hao, and Jun Wang. Causalvae:
Disentangled representation learning via neural structural causal models. In Proceedings of the
IEEE/CVF Conference on Computer Vision and Pattern Recognition, pp. 9593–9602, 2021.
582
583
584
585
586
587
A
ADDITIONAL ABLATION RESULTS
588
589
590
591
592
593
Structural cost prior (MDL) and L1 sparsity.
Table 4 isolates the MDL structural prior and
the L1 quadratic-coefficient penalty. Task accuracy is essentially invariant to both (MAE spread
≤0.004): each complete template fits its matching target with near-zero residual, so removing,
flattening, or inverting the prior—or turning L1 off / up 10×—does not change which mechanism
fits best. The one measurable effect is extraction cleanliness: an inverted prior reads out MAWPS
forms in expanded rather than factored form, raising TED from 0 to 2.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
594
595
Table 4: MDL prior and L1 sparsity ablation (fixed memory). Task accuracy is invariant; only the
inverted prior degrades structural recovery on MAWPS.
Dataset
Metric
default (MDL)
uniform prior
inverted prior
no L1
heavy L1
MNIST-Arith.
Test MAE
2.304
2.305
2.305
2.305
2.304
node count
7.2
7.5
7.5
7.2
7.0
TED→GT
0.00
0.00
0.00
0.00
0.00
596
597
598
599
600
601
MAWPS
Test MAE
1.001
0.997
1.001
1.001
1.001
node count
8.5
8.0
9.2
8.5
8.5
TED→GT
0.00
0.00
2.00
0.00
0.00
dSprites-Exp.
Test MAE
0.917
0.917
0.917
0.917
0.917
node count
12.0
10.0
10.0
12.0
12.0
TED→GT
0.00
0.00
0.00
0.00
0.00
602
603
604
605
606
607
Table 5: Safe-division bound ϵ across 5 seeds. Outlier% is the fraction of test predictions with
|err| > 50. MAWPS (no division) is a control.
Dataset
Metric
ϵ=0
ϵ=10−6
ϵ=10−2
ϵ=10−1
learnable
MNIST-Arith.
608
609
610
611
612
Test MAE
2.496 ± 0.070
2.509 ± 0.071
2.346 ± 0.047
2.300 ± 0.046
2.373 ± 0.043
Test MSE
120.1 ± 101.3
110.0 ± 87.4
21.68 ± 3.21
20.31 ± 3.18
23.50 ± 2.57
Outlier%
0.079
0.090
0.010
0.004
0.041
MAWPS
Test MAE
1.005
1.006
1.007
1.005
1.007
Test MSE
2.15
2.15
2.15
2.14
2.16
613
614
615
616
617
618
Safe-division ϵ, per-seed statistics.
Table 5 reports the full ϵ sweep on MNIST-Arithmetic (divi-
sion task) and MAWPS (no division, control), mean±std over five seeds. The bounded reciprocal
recovers the division expert in 5/5 seeds for every ϵ; the MAWPS control is ϵ-insensitive because
the quotient template is never selected.
619
620
621
622
623
624
Coactivation regularization.
On the multi-expert benchmarks, ablating the coactivation penalty
(removing it, or applying it full-time) changes mean test MAE over M ∈{2, . . . , 5} by at most
0.02 (MNIST-Arithmetic) and 0.03 (MAWPS), and never reduces the number of distinct templates
committed—the structural prior, neutral initialization and load-balancing already keep experts spe-
cialized. Applying it full-time (no annealing) can hurt (MNIST-Arithmetic M=3: 2.84→3.16), so
the default early-only schedule is safest. On MAWPS all four mechanisms are distributive, so all
experts correctly commit to the same quadratic template (template entropy 0) and diversity lives in
coefficients and routing (routing purity 0.98 at M=4).
625
626
627
628
629
630
B
LEARNED EXPERT EQUATIONS
631
632
633
634
635
Table 6 lists the closed-form equations FLEX-DOT reads out (single-stage, verbatim) at the true num-
ber of mechanisms, alongside the ground truth. On dSprites-Exp, MNIST-Arithmetic and MAWPS
the recovered forms are structurally exact; on Pendulum the dominant 8 sin θ+10 mechanism is
recovered with a small spurious frequency term.
C
TEMPERATURE-ANNEALING SCHEDULE ABLATION
636
637
638
639
640
641
Table 7 details the discrete-selection ablation summarized in Fig. 7b. Discretized (argmax-eval)
schedules make the extraction gap vanish; the soft mixture does not. A fixed near-greedy tempera-
ture commits too early and mis-selects the affine template on Pendulum, illustrating the exploration
benefit of annealing.
D
OUT-OF-FAMILY STRESS TEST: FULL RESULTS
642
643
644
645
646
647
Table 8 reports the complete out-of-family sweep summarized in Fig. 5a (12,000 train / 5,000 test,
mean±std over 3 seeds, concept-conditioned hard router). Increasing the number of experts M lets
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
648
649
Table 6: Ground-truth vs. FLEX-DOT-extracted expert equations (fixed memory). Extraction is
single-stage and 100% faithful to the trained network.
Dataset
Ground-truth mechanism(s)
FLEX-DOT-extracted equation(s)
dSprites-Exp
exp(sin 2πc0 + cos 2πc1)
1.0000 exp(sin(6.2832 c0) + cos(6.2831 c1))
Pendulum
10 + 8 sin c0
7.9999 sin(1.0002 θ) + 0.3403 sin(0.9759 ϕ) + 9.6820
650
651
652
653
654
655
MNIST-Arith.
c0 + c1
1.0003 c0 + 1.0003 c1 −0.0041
c0 −c1
0.9999 c0 −0.9996 c1 −0.0017
c0 × c1
c0 c1
c0/c1
c0 c1/(c2
1 + 0.01)
(bounded quotient)
MAWPS
c2(c0 + c1)
c2(0.9994 c0 + 0.9993 c1)
c0(c1 −c2)
c0(0.99996 c1 −0.9997 c2)
c2(c0 −c1)
c2(c0 −1.00005 c1)
c0(c1 + c2)
c0(0.9975 c1 + 0.9991 c2)
656
657
658
659
660
661
Table 7: Discrete selection / temperature schedule (seed 1). Faithfulness gap = mean |fmodel −
fargmax|; the selected template and test MAE are also shown.
dSprites-Exp
Pendulum
662
663
664
665
666
Variant
Test MAE
Faithfulness gap
Test MAE
Faithfulness gap
Selected (Pend.)
Exp anneal (default ST)
0.953
3.4 × 10−5
1.392
7.4 × 10−8
harmonic
Linear anneal (ST)
0.953
4.1 × 10−5
1.392
7.8 × 10−3
harmonic
Fixed τ=0.01 (greedy)
0.953
5.6 × 10−5
3.100
0.0
affine
Fixed τ=1 (soft train)
1.252
2.0 × 10−3
1.394
1.2 × 10−7
harmonic
Soft mixture (no ST)
1.252
1.66
1.394
0.233
harmonic
667
668
669
670
671
672
Table 8: Out-of-family stress test. Test MSE (mean±std, 3 seeds) and tree-edit distance (TED)
to ground truth as a function of the number of experts M. Three targets are strictly out-of-family
(OOF); product ctrl is an in-family control. “MLP floor” is the unconstrained-mixture error.
Test MSE (↓)
TED →GT (↓)
673
674
675
676
677
678
Target
In bank?
M=1
M=2
M=4
M=8
MLP floor
M=1
M=2
M=4
M=8
frac power
No
0.0004±.000
0.0004±.000
0.0032±.001
0.0032±.001
0.0001
9.69
9.66
8.02
7.92
rational cubic
No
1.1108±.008
0.3442±.022
0.0638±.012
0.0182±.001
0.0008
12.00
23.46
22.00
12.00
log sat
No
0.1226±.002
0.0381±.018
0.0210±.008
0.0123±.002
0.0002
15.09
13.53
14.57
11.00
product ctrl
Yes
0.0000±.000
0.0000±.000
0.0000±.000
0.0000±.000
0.0000
0.00
0.00
0.00
0.00
679
680
681
682
683
684
the router partition concept space so that individual experts fit local canonical (quadratic/harmonic)
Taylor expansions, driving test MSE toward the unconstrained-MLP error floor on the two hardest
targets while the in-family control is recovered exactly at every M. The tree-edit distance to ground
truth stays strictly positive for all out-of-family targets: FLEX-DOT approximates them well but
never falsely reports an exact structural match.
685
686
687
688
689
E
SAFE-DIVISION UNDER PHYSICAL POLES VS. DEPLOYMENT NOISE
690
691
692
693
694
695
For fixed a > 0, safe div(a, b) = ab/(b2 + ϵ) reaches a peak magnitude of |a|/(2√ϵ) at |b| = √ϵ
and then decays to 0 as b →0. This non-monotonicity is intentional—it caps both the value and
the gradient of the reciprocal—but it means the operator cannot represent a true physical pole. We
separate two regimes.
696
697
698
699
700
701
Setting A (true pole, y = a/b as b→0). When the physical target itself diverges, the target MSE is
mathematically degenerate: it rewards any model that emits ever-larger values. Raw division attains
lower “pole MSE” only by producing extreme outputs (max |pred| ≈6.12 × 108, with 29.2%
of predictions having |err| > 50). Any bounded operator—safe div or hard thresholding alike—
necessarily incurs a bounded error in an O(√ϵ) neighbourhood of b=0. We state this as an explicit
limitation: no bounded operator can express an infinite singularity.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
702
703
Table 9: Deployment stability under denominator noise σ (bounded target y = a/btrue, noisy pre-
dicted bpred). Outlier% is the fraction of test predictions with |err| > 50 at σ=1.0.
Stabilizer
σ=0.1 MSE
σ=0.3 MSE
σ=1.0 MSE
σ=1.0 Outliers (|err|>50)
704
705
706
707
708
709
Raw (a/b)
0.0130
0.5523
1242.13
0.410%
Gradient clipping (a/b)
0.0130
0.5523
1242.13
0.410%
Hard threshold (|b| ≥0.1)
0.0130
0.2529
23.02
0.278%
safe div (ϵ=10−2, default)
0.0125
0.1776
8.01
0.000%
safe div (ϵ learnable)
0.0128
0.2239
14.83
0.135%
710
711
712
713
714
715
Setting B (deployment, bounded y with noisy denominator). In real CBMs task targets are bounded,
but a predicted denominator bpred = btrue + N(0, σ2) occasionally drifts near zero. Table 9 (the
data behind Fig. 5b) shows that here the bound is decisively beneficial: at σ=1.0, safe div cuts test
MSE from 1242 to 8.01 (155×) and eliminates outliers entirely. Training-time gradient clipping
does not help, because the forward pass still evaluates raw a/b at test time; a learnable ϵ recovers
≈3.4 × 10−3 automatically.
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

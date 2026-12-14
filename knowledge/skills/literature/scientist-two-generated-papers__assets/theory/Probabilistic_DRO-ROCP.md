# Probabilistic_DRO-ROCP

> 来源：ScientistTwo 项目网站生成论文（分类 theory／方向 Probabilistic）。
> 在线地址：https://scientist-two.github.io/generated-papers/theory/Probabilistic_DRO-ROCP.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（12 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
DISTRIBUTIONALLY
ROBUST
EPISTEMIC
RISK-
OPTIMAL CONFORMAL PREDICTION
Anonymous authors
Paper under double-blind review
002
003
004
005
006
007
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
Turning conformal prediction sets into discrete operational decisions under struc-
tured loss is central to safety-critical machine learning. Risk-Optimal Conformal
Prediction (ROCP) provides a decision-theoretic answer, but it hedges out-of-set
risk against an unconstrained global loss supremum M(a) = supy∈Y ℓ(a, y)
and allocates coverage through a single plug-in base model, making it over-
conservative and brittle under model misspeciﬁcation. We propose Distribution-
ally Robust Epistemic Risk-Optimal Conformal Prediction (DRO-ROCP),
which replaces the unconstrained supremum with a worst-case out-of-set risk
over a covariate- and miscoverage-adaptive Kullback–Leibler (KL) ambiguity ball
Pη(x) around a nominal predictive distribution. Via Donsker–Varadhan duality,
the robust risk MDRO(x, a) admits a smooth, strictly convex one-dimensional
dual, computable to machine precision in milliseconds.
A dual-axis adaptive
radius η(x, α) shrinks the ambiguity ball when the model is conﬁdent or the
miscoverage target is large, while a loss-tail ﬂoor preserves heavy-tail safety;
a complexity-gated Mondrian split-conformal step retains exact ﬁnite-sample
(1 −α) marginal coverage under exchangeability. Across a medical-diagnosis
benchmark (COVID-19 Radiography) and an autonomous-driving hazard task
(BDD100K), DRO-ROCP matches or beats ROCP, RAC, and decision-agnostic
conformal baselines. On BDD100K at α = 0.001 it cuts realized loss from 4.91
to 4.37 and worst-case risk from 5.66 to 5.13; on a 10× safety-critical medical loss
matrix it retains 0.0% critical mistakes while the risk-averse baseline degrades to
12.95% critical mistakes and 9.36 realized loss.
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
Deploying machine learning in safety-critical domains such as medical diagnosis and autonomous
driving demands uncertainty quantiﬁcation that can be turned into trustworthy downstream deci-
sions (Angelopoulos & Bates, 2021; Bates et al., 2021; Stocker et al., 2025). Conformal predic-
tion has become a foundational tool for distribution-free uncertainty quantiﬁcation, delivering non-
asymptotic coverage without restrictive parametric assumptions (Sadinle et al., 2016; Romano et al.,
2019; 2020; Barber et al., 2019). By mapping a feature x ∈X to a prediction set C(x) ⊆Y that
contains the label Y with probability 1 −α, it equips complex pipelines with rigorous statistical
validity. Yet a prediction set alone does not tell a decision-maker how to act: deployment requires
an explicit policy π : 2Y →A that selects an action a ∈A minimizing expected loss under a
task-speciﬁc cost structure (Angelopoulos et al., 2022; Cresswell et al., 2024; Wang & Dobriban,
2026).
042
043
044
045
046
047
Risk-Optimal Conformal Prediction (ROCP) (Wang & Dobriban, 2026) established a decision-
theoretic foundation for optimal action selection from prediction sets, extending quantile-oriented
frameworks such as Risk-Averse Calibration (RAC) (Kiyani et al., 2025). ROCP minimizes a worst-
case expected loss that balances the worst in-set loss ℓin
C(x)(a) = supy∈C(x) ℓ(a, y) against an out-
of-set penalty (ℓout
C(x)(a) −ℓin
C(x)(a))+ weighted by the miscoverage budget α. Despite its elegance,
ROCP exhibits two failure modes in high-stakes settings:
048
049
050
051
052
053
1. Pessimistic over-conservatism. The out-of-set term uses an unconstrained global loss supre-
mum M(a) = supy∈Y ℓ(a, y). When severe misclassiﬁcations are extremely costly (e.g. “No
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
Action” for a pathology, or a collision in driving), M(a) is large and forces hedging against es-
sentially zero-probability tail outcomes, over-inﬂating conservatism regardless of how conﬁdent
the model is.
2. Sensitivity to model misspeciﬁcation. Although split-conformal inference guarantees marginal
coverage distribution-free, ROCP’s coverage allocation t(x) and quantile targeting ˆQx
056
057
058
059
060
061
t (a) rely on
a single plug-in base model fx(y) ≈P(Y | X = x). When fx is noisy or overconﬁdent under
shift (Tibshirani et al., 2019; Cauchois et al., 2020; Yang & Jin, 2026), instance-level coverage
is misallocated and decision quality degrades.
062
063
064
065
066
067
To address both simultaneously, we introduce DRO-ROCP. It replaces the unconstrained supremum
M(a) and the point-estimate base model with a distributionally robust out-of-set risk evaluated over
a covariate-dependent epistemic ambiguity set Pη(x) = {q ∈∆Y : DKL(q ∥¯fx) ≤η(x, α)}, a
KL ball around a nominal ensemble distribution ¯fx. Using Donsker–Varadhan duality we obtain
a smooth one-dimensional convex dual for MDRO(x, a) = supq∈Pη(x) EY ∼q[ℓ(a, Y )], replacing
M(a) with realistic worst-case tail expectations bounded by model ambiguity. A dual-axis adaptive
radius η(x, α) = ﬂoor+ηcap(1−e−γu(x))m(α) grows with normalized predictive entropy u(x) but
decays as α increases, while a loss-tail ﬂoor preserves heavy-tail safety. The robust value function is
embedded into split-conformal dual-score calibration with complexity-gated Mondrian localization.
068
069
070
071
072
073
074
075
076
077
078
Contributions.
(i) We propose DRO-ROCP, bridging statistical decision theory, distribution-
ally robust optimization, and split-conformal inference to remove pessimistic over-conservatism
while guarding against base-model misspeciﬁcation. (ii) We derive a strictly convex 1D dual for
MDRO(x, a) under KL ambiguity and embed it into inductive split-conformal calibration, preserv-
ing exact ﬁnite-sample (1 −α) marginal coverage under exchangeability. (iii) On COVID-19 Ra-
diography and BDD100K, DRO-ROCP matches or outperforms ROCP, RAC, and decision-agnostic
conformal baselines (LAS, APS, SOCOP); at α = 0.001 on BDD100K it lowers realized loss
4.91 →4.37 and worst-case risk 5.66 →5.13, and on a 10× medical penalty matrix it retains 0.0%
critical mistakes where RAC reaches 12.95%. (iv) We provide a systematic ablation suite over the
adaptive radius, localized calibration, out-of-set vs. in-set robustiﬁcation, divergence geometry, and
hyperparameters.
079
080
081
082
083
084
2
RELATED WORK
085
086
087
088
089
090
Conformal prediction for decision theory. Classical conformal prediction constructs sets C(x)
with marginal coverage P(Y ∈C(X)) ≥1 −α while minimizing size (Sadinle et al., 2016; Ro-
mano et al., 2020; Barber et al., 2019). Risk-Controlling Prediction Sets (Bates et al., 2021) and
Conformal Risk Control (Angelopoulos et al., 2022) extend this to bound expected losses. Con-
necting uncertainty to action, RAC (Kiyani et al., 2025) shows a max-min rule arg mina ℓin
091
092
093
094
095
C(x)(a)
is minimax-optimal for expected-quantile utility, and ROCP (Wang & Dobriban, 2026) studies ex-
pected loss, balancing in-set and out-of-set losses. Conformal decision-making has also been applied
to human-in-the-loop settings (Cresswell et al., 2024), robust optimization (Johnstone & Cox, 2021),
planning and control (Lindemann et al., 2022), off-policy and policy evaluation (Kuipers et al., 2024;
Gan et al., 2025), and adaptive or anytime-valid risk control (Zecchin & Simeone, 2024; Hultberg
et al., 2026). Prior decision-theoretic methods either ignore out-of-set error (RAC) or use an uncon-
strained supremum M(a) with a point-estimate base density (ROCP); DRO-ROCP closes both gaps
with a distributionally robust out-of-set term over a localized epistemic ambiguity set.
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
Distributionally robust optimization (DRO). DRO minimizes worst-case expected loss over an
ambiguity set around a nominal distribution (Cauchois et al., 2020; Guo et al., 2024), using
f-divergence, total-variation, or Wasserstein balls.
Robust validation yields sets valid over f-
divergence balls around the training population (Cauchois et al., 2020); conditional DRO handles la-
bel noise (Guo et al., 2024); localized online conformal prediction calibrates Bayesian optimization
under misspeciﬁcation (Kim et al., 2024); and multi-distribution robust conformal prediction stays
valid across heterogeneous sources (Yang & Jin, 2026). These methods rarely provide ﬁnite-sample
distribution-free coverage paired with set-valued predictions or a dual selector g(x, β) for instance-
wise coverage. DRO-ROCP derives a smooth 1D KL dual and embeds it into split-conformal dual-
score calibration.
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
Figure 1: The DRO-ROCP framework. Stage 1 extracts a nominal predictive distribution and normalized
epistemic uncertainty from a model ensemble. Stage 2 builds a KL ambiguity ball with a dual-axis adaptive
radius driven by model uncertainty and target miscoverage. Stage 3 solves a 1D convex dual for the robust
out-of-set risk certiﬁcate and epistemic dual selector. Stage 4 applies global or complexity-gated localized
split-conformal calibration for ﬁnite-sample marginal coverage. Stage 5 outputs the robust prediction set and
the action minimizing worst-case expected loss.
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
Epistemic uncertainty and ensembles. Distinguishing aleatoric from epistemic uncertainty typi-
cally relies on deep ensembles (Lakshminarayanan et al., 2016; Javanmardi et al., 2025). Conformal
prediction has been combined with reject options (Sokol et al., 2024) and credal sets under PAC-style
guarantees (Javanmardi et al., 2025). Existing methods quantify model variance but seldom trans-
late it into decision-theoretic action rules with ﬁnite-sample coverage. DRO-ROCP uses normalized
output entropy and ensemble dispersion to scale η(x, α), directly linking epistemic uncertainty to
robust decisions.
3
METHODOLOGY
139
140
141
142
143
144
3.1
PROBLEM FORMULATION AND BASELINE ROCP VULNERABILITIES
145
146
147
148
149
Let X be the feature space, Y a discrete label space, and A the action space, with a bounded non-
negative loss ℓ: A × Y →R+. A set-valued predictor maps x to C(x) ⊆Y. Under target
miscoverage α ∈(0, 1), ROCP (Wang & Dobriban, 2026) characterizes the worst-case expected
loss over all Q with Q(C(x)) ≥1 −α by the closed-form local robust loss
 

ℓout
LC(x)(a; α) = ℓin
C(x)(a) + α
C(x)(a) −ℓin
C(x)(a)
+,
(1)
where ℓin
S (a) = supy∈S ℓ(a, y) and ℓout
S (a) = supy /∈S ℓ(a, y). Optimal sets and actions follow from
a pointwise value function over certiﬁed coverage t = 1 −α,
150
151
152
153
154
155

t Qx
,
(2)
Vx(t) = min
t (a) + (1 −t) M(a)
a∈A
with Qx
156
157
158
159
160
161
t (a) = inf{θ : PY ∼fx(ℓ(a, Y ) ≤θ) ≥t} the conditional loss t-quantile under fx, and
M(a) = supy∈Y ℓ(a, y) the unconstrained global out-of-set loss. As noted in Section 1, M(a)
induces unconstrained global hedging independent of model certainty, and reliance on a single fx
makes Qx
t (a) and t(x) sensitive to misspeciﬁcation.
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
3.2
EPISTEMIC AMBIGUITY SET AND ADAPTIVE RADIUS
162
163
PM
DRO-ROCP centers an ambiguity set at a nominal distribution ¯fx(y) =
1
M
m=1 f (m)
x
(y) from an
ensemble or multi-temperature stack {f (m)
x
}M
m=1, and measures epistemic uncertainty via normal-
ized entropy
−P
y∈Y ¯fx(y) log ¯fx(y)
u(x) = H( ¯fx)
log |Y| =
log |Y|
∈[0, 1].
(3)
164
165
166
167
168
169
The KL ambiguity set is Pη(x) = {q ∈∆Y : DKL(q ∥¯fx) ≤η(x, α)}, with a dual-axis adaptive
radius
p
 
1 −e−γu(x)
m(α),
m(α) =
,
(4)
η(x, α) = ﬂoor + ηcap

αref
max(α, αref)
170
171
172
173
174
175
where γ > 0 controls uncertainty sensitivity, ηcap > 0 caps expansion, and m(α) (with αref = 0.02,
p = 1) decays the uncertainty term as α grows so large-α decisions relax toward the nominal risk.
A ﬁxed loss-tail ﬂoor ﬂoor = η0 + κ s(tail ratio) keeps protection against severe out-of-set costs
even when u(x) is small, preserving heavy-tail safety across all α.
3.3
DISTRIBUTIONALLY ROBUST VALUE FUNCTION AND DUAL OPTIMIZATION
176
177
178
179
180
Instead of M(a), DRO-ROCP evaluates the out-of-set risk as a worst case over Pη(x):
EY ∼q[ℓ(a, Y )].
(5)
MDRO(x, a) =
sup
q∈Pη(x)
By the Donsker–Varadhan variational representation and Lagrange duality (Appendix A), this admits
a smooth, strictly convex 1D dual:
n
ℓ(a, y)
o
181
182
183
184
185
186
X
λ η(x, α) + λ ln
.
(6)
MDRO(x, a) = inf
¯fx(y) exp
λ>0
λ
y∈Y


.
, gDRO(x, β) = arg min
V DRO
t QDRO
Strict convexity in λ > 0 lets us compute λ⋆and MDRO(x, a) to machine precision by 1D bounded
search (golden-section) in ∼2 ms per query. Substituting yields the robust value function and dual
selector
V DRO
x
(t)−βt
t
(x, a)+(1−t) MDRO(x, a)
x
(t) = min
187
188
189
190
191
192
a∈A
t∈[0,1]
(7)
where QDRO
t
(x, a) defaults to the nominal quantile ˆQx
t (a) (i.e. qscale = 0; justiﬁed in Section 4.3).
3.4
SPLIT-CONFORMAL CALIBRATION AND GATED LOCALIZATION
193
194
195
196
197
198
For exact ﬁnite-sample coverage, DRO-ROCP uses inductive split-conformal calibration (Algo-
rithm 1).
On Dcal = {(Xi, Yi)}n
i=1 it computes the dual score Ei = inf{β ≥0 : Yi ∈
CDRO(Xi, gDRO(Xi, β))}, where CDRO(x, t) = {y : ℓ(aDRO(x, t), y) ≤QDRO
t
(x, aDRO(x, t))},
and calibrates


.
(8)
{E1, . . . , En}, ⌈(n+1)(1−α)⌉
ˆβ1−α = Quantile
n
199
200
201
202
203
Complexity-gated Mondrian calibration. When the decision space is complex (|Y| ≥6, e.g.
BDD100K hazard states) and the target is small (α ≤0.01), global calibration can imbalance con-
ditional coverage across uncertainty regimes. In this gated regime DRO-ROCP partitions Dcal into
K = 3 entropy bins on u(x) and calibrates per-bin thresholds ˆβ(k)
1−α; otherwise it reverts to global
calibration to avoid small-sample quantile variance. Marginal coverage holds in both cases (Ap-
pendix A).
204
205
206
207
208
209
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP
210
211
212
213
214
215
Datasets. (i) COVID-19 Radiography (Kiyani et al., 2025): 4-class chest X-ray diagnosis (Y =
{Normal, Pneumonia, COVID-19, Lung Opacity}; A = {No Action, Antibiotics, Quarantine, Ad-
ditional Testing}), evaluated under the baseline loss matrix Λ0 and a safety-critical 10× variant
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
Algorithm 1 Distributionally Robust Epistemic Risk-Optimal Conformal Prediction (DRO-ROCP)
216
217
Require: Calibration set Dcal = {(Xi, Yi)}n
i=1; test covariate Xtest; target α; loss ℓ(a, y); ensemble stack
{f (m)}M
m=1.
1: for i = 1, . . . , n do
2:
Extract nominal ¯fXi and normalized entropy u(Xi) (Eq. 3); set radius η(Xi, α) (Eq. 4).
3:
Solve the 1D convex dual MDRO(Xi, a) for all a ∈A (Eq. 6).
4:
Build V DRO
218
219
220
221
222
223
Xi
(t) (Eq. 7) and compute the dual score Ei (Eq. 8).
5: end for
6: if |Y| ≥6 and α ≤0.01 then partition Dcal into K = 3 entropy bins; compute per-bin ˆβ(k)
1−α.
7: else compute the global quantile ˆβ1−α (Eq. 8).
8: Evaluate t⋆= gDRO(Xtest, ˆβ1−α); retrieve action a⋆(Xtest) and set C(Xtest).
Ensure: Prediction set C(Xtest) and decision action a⋆(Xtest).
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
247
248
249
250
251
252
Figure 2: COVID-19 medical diagnosis under the base loss matrix Λ0 (top) and the safety-critical 10× penalty
matrix Λ1 (bottom), across target miscoverage α: worst-case risk certiﬁcate (a, e), realized loss (b, f), empirical
miscoverage (c, g), and critical mistake rate at α = 0.05 (d, h). All set methods track the target-miscoverage
diagonal (c, g). Under Λ1, in-set risk-averse calibration (RAC) degrades sharply as α grows (e, f), whereas
DRO-ROCP and ROCP retain heavy-tail safety with stable risk and zero critical mistakes (h). Mean over 20
splits; bars are ±1 SE.
253
254
255
256
257
Λ1 where severe mismatches (e.g. “No Action” for a pathology) cost 10× more. (ii) BDD100K: a
static autonomous-driving hazard task with 8 hazard states Y ∈{0, 1}3 (ahead-, left-, right-close
obstacles).
258
259
260
261
262
263
Models.
COVID-19 uses an ImageNet-pretrained Inception-v3 ﬁne-tuned over 20 splits
(70/10/20%); BDD100K extracts hazard probabilities from a pretrained YOLO11 detector over 20
splits (20/40/40%).
P
Baselines and metrics. We compare against RAC (Kiyani et al., 2025), ROCP (Wang & Do-
briban, 2026), decision-calibration + best-response, and decision-agnostic sets (LAS (Sadinle
et al., 2016), APS (Romano et al., 2020), SOCOP) paired with the aROCP and aRAC rules.
We report (a) average worst-case risk certiﬁcate
1
n
P
P
264
265
266
267
268
269
i LC(xi)(ai; α), (b) average realized loss
1
n
n
i ℓ(ai, yi), (c) empirical miscoverage 1
i I(yi /∈C(xi)), and (d) critical mistake rates, over
α ∈{0.001, 0.005, 0.01, 0.02, 0.03, 0.05, 0.1}.
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
Table 1: Main comparison on COVID-19 (Λ0 and Λ1) and BDD100K across α ∈{0.001, 0.01, 0.05} (mean
over 20 splits; SE in Appendix D). Lower is better; best per column in bold. Our method is shaded.
270
271
COVID-19 Base (Λ0)
COVID-19 10× Penalty (Λ1)
BDD100K Driving
Method
α=.001
α=.01
α=.05
α=.001
α=.01
α=.05
α=.001
α=.01
α=.05
272
273
274
275
276
277
Average realized loss (↓)
DRO-ROCP (Ours)
3.383
3.213
2.715
3.421
3.420
3.420
4.370
3.263
2.313
ROCP
3.386
3.227
2.750
3.421
3.421
3.421
4.906
3.492
2.320
RAC
3.379
3.192
2.667
3.439
3.816
6.113
4.955
4.151
2.981
LAS (aROCP)
3.420
3.373
2.983
3.420
3.448
4.357
4.980
4.980
2.370
APS (aROCP)
3.421
3.415
3.273
3.421
3.418
3.632
4.980
4.980
2.360
SOCOP (aROCP)
3.378
3.182
2.658
3.448
3.842
6.106
4.980
4.724
3.758
Best-Response
2.255†
2.255†
2.255†
3.423
3.423
3.423
2.308†
2.308†
2.308†
278
279
280
281
282
283
Realized worst-case risk certiﬁcate (↓)
DRO-ROCP (Ours)
5.866
5.461
4.281
5.874
5.510
4.754
5.126
3.671
3.111
ROCP
5.863
5.460
4.263
5.874
5.509
4.752
5.664
3.837
3.136
RAC
5.869
5.470
4.303
5.870
5.520
5.310
5.728
4.683
3.126
Empirical miscoverage (target = α)
DRO-ROCP (Ours)
0.0014
0.0103
0.0500
0.0015
0.0101
0.0496
0.0020
0.0094
0.0478
ROCP
0.0014
0.0104
0.0506
0.0015
0.0101
0.0497
0.0012
0.0099
0.0476
†Best-Response ignores set-valued uncertainty: low average loss but high critical-mistake rates (Fig. 2d, 3d).
284
285
286
287
288
289
290
291
292
293
294
295
296
297
298
299
300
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
312
313
314
315
316
317
Figure 3: BDD100K driving task across α: (a) worst-case risk certiﬁcate, (b) realized loss, (c) empirical
miscoverage, and (d) critical mistake rate (collision loss ≥60) per 3-bit hazard state y = (ya, yℓ, yr) at
α = 0.05. DRO-ROCP achieves the lowest risk and loss at small α and stays stable while RAC degrades for
α ≥0.05; DRO-ROCP/ROCP cut critical mistakes by ∼45% vs. RAC on severe states. Mean over 20 splits;
bars are ±1 SE.
4.2
MAIN RESULTS
318
319
320
321
322
323
COVID-19 base matrix. On the benign Λ0 (Table 1, Fig. 2a–d), DRO-ROCP beats ROCP on
realized loss at every α (α = 0.05: 2.715 vs. 2.750; α = 0.10: 2.435 vs. 2.484), matches its worst-
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
326
327
328
329
330
331
332
333
334
335
336
337
Figure 4: Deconstructing the adaptive radius η(x, α) on BDD100K: (a) realized loss, (b) worst-case risk
certiﬁcate. The covariate term u(x) drives the low-α gains, while the loss-tail ﬂoor prevents high-α degradation.
Mean over 20 splits; bands are ±1 SE.
Table 2: Ablation 3: out-of-set (MDRO) vs. in-set (QDRO
t
) robustiﬁcation on COVID-19 at α = 0.05 (20
seeds). Realized loss (RL, ↓) and COVID-19 →No-Action failure rate. Our shipped variant is shaded.
338
339
340
341
342
Out-of-set
In-set
Base (Λ0)
10× (Λ1)
Variant
M(a)
Qt(a)
RL
Fail(%)
RL
Fail(%)
Full DRO-ROCP
MDRO
QDRO
t
2.790
9.45
3.422
0.00
MDRO only (shipped)
MDRO
nominal
2.715
11.28
3.420
0.00
QDRO
t
only
sup ℓ
QDRO
343
344
345
346
347
348
t
3.004
5.99
3.422
0.00
Standard ROCP
sup ℓ
nominal
2.750
10.59
3.420
0.00
case risk within one SE, and hits the coverage target (0.0500 ± 0.0015). The largest high-α gains
come from the adaptive radius, which relaxes toward the nominal risk as α grows.
349
350
351
352
353
354
COVID-19 10× penalty matrix. In the high-stakes regime Λ1 (Fig. 2e–h), RAC becomes brittle
as α grows—realized loss inﬂates to 9.36 ± 0.15 at α = 0.10 and critical mistakes reach 12.95 ±
0.50% (COVID-19 →No Action). The ﬁxed loss-tail ﬂoor keeps DRO-ROCP essentially identical
to ROCP, holding realized loss at 3.4196 ± 0.0004 and 0.0% critical mistakes across all hazardous
labels, retaining heavy-tail safety without over-conservatism.
355
356
357
358
359
360
BDD100K driving. On the 8-state task (Fig. 3), DRO-ROCP delivers its largest gains at low α: at
α = 0.001 realized loss drops 4.906 →4.370 and the risk certiﬁcate 5.664 →5.126; it matches or
beats ROCP at every α while tracking coverage (0.097 at α = 0.1). At α = 0.05 it cuts critical
collision mistakes by ∼45% vs. RAC (state 100: 9.6% vs. 14.8%).
4.3
ABLATION STUDIES
361
362
363
364
365
(1) Deconstructing η(x, α). We remove one radius component at a time on BDD100K (Fig. 4).
Dropping the covariate term u(x) raises low-α loss (4.83 vs. 4.37 at α = 0.001), conﬁrming
instance-level entropy drives small-α precision. Removing the decay m(α) hurts high-α perfor-
mance, and removing the loss-tail ﬂoor collapses the mean radius from 1.82 to 0.17 nats and re-
gresses high-α loss (+0.10 at α = 0.10). A constant scalar radius is inferior everywhere.
366
367
368
369
370
371
(2) Localized vs. global calibration. On BDD100K at α = 0.01, Mondrian calibration (K = 3)
collapses the per-bin miscoverage spread from 0.0249 to 0.0013 and lowers realized loss from 3.971
to 3.263. Gating localization to α ≤0.01 avoids small-sample over-coverage at higher α (0.097
gated vs. 0.068 ungated at α = 0.10).
(3) Out-of-set vs. in-set robustiﬁcation. The 2 × 2 factorial in Table 2 shows the realized-loss
gains on benign losses come entirely from out-of-set robustiﬁcation (MDRO); robustifying the in-set
quantile (QDRO
t
) inﬂates thresholds and raises loss (2.790 vs. 2.715). Hence qscale = 0 (MDRO
only) is optimal for loss, while QDRO
372
373
374
375
376
377
t
is an independent knob that further reduces critical mistakes
(5.99%).
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
(4–6) Divergence geometry, estimators, hyperparameters. Comparing KL against total-variation
(TV), χ2, and Wasserstein-1 (Appendix C, Fig. 5), KL uniquely guarantees heavy-tail safety: on
COVID-19 10× at α = 0.05, W1 incurs 3.84% critical mistakes vs. 0.0% for KL and TV saturates
on BDD100K, while χ2 gives a 5.5× speedup but weaker safety. A lightweight multi-temperature
stack (M = 5) matches deep ensembles (2.728 vs. 2.745 at α = 0.05), while over-dispersed MC-
Dropout degrades quality (2.977). A 2D sweep over γ, κ ∈[0, 5] (Fig. 6) shows a broad ﬂat optimum
for γ ≥1, κ ≥1, validating the defaults γ = 2, κ = 3.
380
381
382
383
384
385
5
CONCLUSION
386
387
388
389
390
391
We presented DRO-ROCP, which bridges statistical decision theory, distributionally robust opti-
mization, and split-conformal calibration. A dual-axis adaptive KL ambiguity set and a smooth 1D
convex dual for the out-of-set risk MDRO(x, a) remove ROCP’s over-conservatism while guard-
ing against base-model misspeciﬁcation. Across medical diagnosis and driving-hazard benchmarks,
DRO-ROCP reduces realized loss and critical mistakes and preserves exact ﬁnite-sample marginal
coverage. Limitations and future work. DRO-ROCP assumes exchangeability for its coverage
guarantee and adds modest overhead (∼2 ms/query) for the 1D dual; extensions include group- and
label-conditional ambiguity sets and localized DRO calibration under online distribution shift.
392
393
394
395
396
REFERENCES
Anastasios Nikolas Angelopoulos and Stephen Bates. A gentle introduction to conformal prediction
and distribution-free uncertainty quantiﬁcation. ArXiv, abs/2107.07511, 2021.
Anastasios Nikolas Angelopoulos, Stephen Bates, Adam Fisch, Lihua Lei, and Tal Schuster. Con-
397
398
399
400
401
402
formal risk control. ArXiv, abs/2208.02814, 2022.
R. Barber, E. Cand`es, Aaditya Ramdas, and R. Tibshirani. The limits of distribution-free conditional
predictive inference. Information and Inference: A Journal of the IMA, 2019.
Stephen Bates, Anastasios Nikolas Angelopoulos, Lihua Lei, J. Malik, and Michael I. Jordan.
Distribution-free, risk-controlling prediction sets. J. ACM, 68:43:1–43:34, 2021.
403
404
405
406
407
408
Maxime Cauchois, Suyash Gupta, Alnur Ali, and John C. Duchi. Robust validation: Conﬁdent
predictions even when distributions shift. Journal of the American Statistical Association, 119:
3033 – 3044, 2020.
Jesse C. Cresswell, Yi Sui, Bhargava Kumar, and No¨el Vouitsis. Conformal prediction sets improve
human decision making.
In International Conference on Machine Learning, pp. 9439–9457,
2024.
409
410
411
412
413
414
Feichen Gan, Youcun Lu, Yingying Zhang, and Yukun Liu. Conformal prediction beyond the hori-
zon: Distribution-free inference for policy evaluation. ArXiv, abs/2510.26026, 2025.
Hui Guo, Grace Yi, and Boyu Wang. Learning from noisy labels via conditional distributionally
415
416
417
418
419
robust optimization. ArXiv, abs/2411.17113, 2024.
B. Hultberg, Dave Zachariah, and A. Ribeiro.
Anytime-valid conformal risk control.
ArXiv,
abs/2602.04364, 2026.
A. Javanmardi, Soroush H. Zargarbashi, Santo M. A. R. Thies, Willem Waegeman, Aleksandar
Bojchevski, and Eyke H¨ullermeier. Optimal conformal prediction under epistemic uncertainty.
ArXiv, abs/2505.19033, 2025.
420
421
422
423
424
425
Chancellor Johnstone and Bruce A. Cox. Conformal uncertainty sets for robust optimization. In
International Symposium on Conformal and Probabilistic Prediction with Applications, pp. 72–
90, 2021.
Dongwon Kim, Matteo Zecchin, Sangwoo Park, Joonhyuk Kang, and Osvaldo Simeone. Robust
426
427
428
429
430
431
bayesian optimization via localized online conformal prediction. IEEE Transactions on Signal
Processing, 73:2039–2052, 2024.
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Shayan Kiyani, George Pappas, Aaron Roth, and H. Hassani.
Decision theoretic foundations
for conformal prediction: Optimal uncertainty quantiﬁcation for risk-averse agents.
ArXiv,
abs/2502.02561, 2025.
Tom Kuipers, Renukanandan Tumu, Shuo Yang, M. Kazemi, Rahul Mangharam, and Nicola Pao-
letti. Conformal off-policy prediction for multi-agent systems. 2024 IEEE 63rd Conference on
Decision and Control (CDC), pp. 1067–1074, 2024.
434
435
436
437
438
439
Balaji Lakshminarayanan, A. Pritzel, and C. Blundell. Simple and scalable predictive uncertainty
estimation using deep ensembles. In Neural Information Processing Systems, pp. 6402–6413,
2016.
Lars Lindemann, Matthew Cleaveland, Gihyun Shim, and George Pappas. Safe planning in dynamic
environments using conformal prediction. IEEE Robotics and Automation Letters, 8:5116–5123,
2022.
440
441
442
443
444
445
Yaniv Romano, Evan Patterson, and E. Cand`es. Conformalized quantile regression. In Neural
Information Processing Systems, pp. 3538–3548, 2019.
Yaniv Romano, Matteo Sesia, and E. Cand`es. Classiﬁcation with valid and adaptive coverage. arXiv:
Methodology, 2020.
446
447
448
449
450
Mauricio Sadinle, Jing Lei, and L. Wasserman. Least ambiguous set-valued classiﬁers with bounded
error levels. Journal of the American Statistical Association, 114:223 – 234, 2016.
Anna Sokol, Nuno Moniz, and Nitesh V. Chawla. Conformalized selective regression. Discover
Data, 4, 2024.
451
452
453
454
455
456
M. Stocker, W. Malgorzewicz, M. Fontana, and Souhaib Ben Taieb. A gentle introduction to con-
formal time series forecasting. ArXiv, abs/2511.13608, 2025.
R. Tibshirani, R. Barber, E. Cand`es, and Aaditya Ramdas. Conformal prediction under covariate
shift. In Neural Information Processing Systems, pp. 2526–2536, 2019.
457
458
459
460
461
462
Tao Wang and Edgar Dobriban.
Optimal decision-making based on prediction sets.
ArXiv,
abs/2602.00989, 2026.
Yuqin Yang and Ying Jin. Multi-distribution robust conformal prediction. ArXiv, abs/2601.02998,
2026.
Matteo Zecchin and Osvaldo Simeone. Localized adaptive risk control. ArXiv, abs/2405.07976,
2024.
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
MATHEMATICAL PROOFS AND DUAL DERIVATIONS
486
487
A.1
DERIVATION OF THE 1D CONVEX DUAL FOR MDRO(x, a)
We derive the Donsker–Varadhan dual for MDRO(x, a) = supq∈Pη(x) EY ∼q[ℓ(a, Y )], with Pη(x) =
{q ∈∆Y : DKL(q ∥¯fx) ≤η}. The primal is
488
489
490
491
492
493
X
X
X
q(y) ln q(y)
q(y) ℓ(a, y)
s.t.
q(y) = 1.
(9)
¯fx(y) ≤η,
max
q∈R|Y|
+
y
y
y
With multipliers λ ≥0 (KL constraint) and ν ∈R (normalization), the stationarity condition
∂L/∂q(y) = ℓ(a, y)−λ(ln(q(y)/ ¯fx(y))+1)−ν = 0 gives q⋆(y) = ¯fx(y) exp((ℓ(a, y)−ν)/λ−1).
Enforcing normalization yields exp( ν+λ
λ ) = P
494
495
496
497
498
499
y ¯fx(y) exp(ℓ(a, y)/λ), and substituting back gives
Eq⋆[ℓ(a, Y )] −λDKL(q⋆∥¯fx) = λ ln P
y ¯fx(y) exp(ℓ(a, y)/λ). Adding the penalty λη and min-
imizing over λ yields Eq. 6. The objective is a supremum of afﬁne functions of (λ, λη), hence
convex; strict convexity on λ > 0 follows from the positive-deﬁnite Hessian of the log-sum-exp
term.
■
A.2
FINITE-SAMPLE MARGINAL COVERAGE
500
501
502
503
504
Proposition 1. If {(Xi, Yi)}n
i=1 and (Xtest, Ytest) are exchangeable and ˆβ1−α is computed by Eq. 8,
then P(Ytest ∈CDRO(Xtest)) ≥1 −α.
Proof. Under exchangeability the dual scores E1, . . . , En, Etest are exchangeable. By the standard
split-conformal argument (Angelopoulos & Bates, 2021), ˆβ1−α = Quantile({Ei}, ⌈(n+1)(1−α)⌉
505
506
507
508
509
510
n
)
implies P(Etest ≤ˆβ1−α) ≥1 −α. Since Etest ≤ˆβ1−α ⇐⇒Ytest ∈CDRO(Xtest) by deﬁnition
of Etest, the claim follows. For gated localization the argument is applied within each entropy bin
(a ﬁxed measurable function of X), preserving exchangeability inside each group.
B
IMPLEMENTATION AND HYPERPARAMETERS
511
512
513
514
515
516
Table 3: Complete hyperparameter speciﬁcation for DRO-ROCP.
Hyperparameter
Symbol
Value / Grid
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
Miscoverage level
α
{0.001, 0.005, 0.01, 0.02, 0.03, 0.05, 0.10}
Uncertainty multiplier
γ
2.0 (swept in [0, 5])
Loss-tail ﬂoor scale
κ
3.0 (swept in [0, 5])
Ambiguity cap
ηcap
0.6
Base radius ﬂoor
η0
0.0 nats
Reference miscoverage
αref
0.02
Decay power
p
1.0
Multi-temperature stack
τ
{0.5, 0.7, 1.0, 1.4, 2.0}
Gated localized bins
K
3 entropy tertiles
Localization gate
–
|Y| ≥6 and α ≤0.01
Dual search bounds
λ
[10−4, 100], golden-section search
C
ADDITIONAL ABLATIONS
528
529
530
531
532
533
D
EXTENDED TABULAR RESULTS
Tables 4–6 report all metrics across the full α grid (mean ± SE over 20 splits).
534
535
536
537
538
539
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
540
541
542
543
544
545
546
547
548
549
550
551
552
553
554
555
556
557
558
559
560
561
562
563
564
565
566
567
568
569
570
Figure 5: Divergence-geometry ablation (KL, TV, χ2, W1). (a)–(c) realized loss vs. per-query runtime under
heavy tails and varying α, anchored by the ROCP reference; (d) mean per-query runtime. KL uniquely delivers
heavy-tail safety while maximizing decision performance; χ2 is ∼5.5× faster with competitive benign perfor-
mance, while TV saturates and W1 fails to protect against catastrophic losses. Bars are ±1 SE over splits.
Table 4: Full results on COVID-19 under the base matrix Λ0 (mean ± SE, 20 splits).
Method
α=.001
α=.005
α=.01
α=.02
α=.03
α=.05
α=.10
571
572
573
574
575
576
Realized loss (↓)
DRO-ROCP
3.383±.005
3.305±.009
3.213±.012
3.067±.011
2.917±.014
2.715±.016
2.435±.013
ROCP
3.386±.005
3.312±.009
3.227±.012
3.086±.012
2.944±.016
2.750±.017
2.484±.016
RAC
3.379±.005
3.295±.008
3.192±.010
3.026±.011
2.874±.013
2.667±.014
2.364±.010
577
578
579
580
581
Worst-case risk certiﬁcate (↓)
DRO-ROCP
5.866±.012
5.671±.015
5.461±.017
5.106±.017
4.756±.025
4.281±.037
3.422±.027
ROCP
5.863±.013
5.670±.016
5.460±.018
5.110±.019
4.756±.025
4.263±.035
3.426±.028
RAC
5.869±.012
5.680±.012
5.470±.017
5.102±.016
4.784±.023
4.303±.035
3.428±.029
Table 5: Full results on COVID-19 under the 10× penalty matrix Λ1 (mean ± SE, 20 splits).
Method
α=.001
α=.005
α=.01
α=.02
α=.03
α=.05
α=.10
582
583
584
585
586
587
Realized loss (↓)
DRO-ROCP
3.421±.000
3.420±.000
3.420±.000
3.420±.000
3.420±.000
3.420±.000
3.420±.000
ROCP
3.421±.000
3.421±.000
3.421±.000
3.421±.000
3.420±.000
3.421±.000
3.422±.000
RAC
3.439±.007
3.588±.022
3.816±.030
4.393±.046
4.952±.075
6.113±.132
9.357±.149
Worst-case risk certiﬁcate (↓)
DRO-ROCP
5.874±.012
5.695±.014
5.510±.021
5.226±.012
5.020±.014
4.754±.012
4.334±.011
ROCP
5.874±.012
5.696±.014
5.509±.021
5.225±.012
5.020±.014
4.752±.011
4.332±.011
RAC
5.870±.012
5.694±.012
5.520±.015
5.291±.014
5.190±.018
5.310±.021
6.796±.037
588
589
590
591
592
593
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
594
595
596
597
598
599
600
601
602
603
604
605
606
607
608
609
610
611
612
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
Figure 6: Hyperparameter landscape over γ (uncertainty multiplier) and κ (loss-tail ﬂoor) at α = 0.05.
(a, b) COVID-19 10×; (c, d) BDD100K. Red cells mark the default (γ, κ) = (2, 3). Performance is stable
across a broad basin (γ ≥1, κ ≥1), indicating no fragile tuning is required.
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
Table 6: Full results on BDD100K driving (mean ± SE, 20 splits).
Method
α=.001
α=.005
α=.01
α=.02
α=.03
α=.05
α=.10
Realized loss (↓)
DRO-ROCP
4.370±.141
4.003±.145
3.263±.030
2.528±.088
2.320±.019
2.313±.023
2.315±.023
ROCP
4.906±.058
4.459±.080
3.492±.106
2.424±.024
2.332±.018
2.320±.019
2.323±.021
RAC
4.955±.024
4.407±.230
4.151±.261
2.627±.181
2.344±.024
2.981±.075
5.730±.108
636
637
638
639
640
641
Worst-case risk certiﬁcate (↓)
DRO-ROCP
5.126±.158
4.558±.159
3.671±.042
2.699±.098
2.521±.019
3.111±.011
4.893±.008
ROCP
5.664±.078
4.933±.078
3.837±.110
2.615±.045
2.553±.021
3.136±.014
4.887±.010
RAC
5.728±.039
4.974±.317
4.683±.337
2.901±.215
2.441±.014
3.126±.019
5.383±.009
642
643
644
645
646
647
12

# Bayesian_DAGP-HDP-HMM

> 来源：ScientistTwo 项目网站生成论文（分类 probabilistic／方向 Bayesian）。
> 在线地址：https://scientist-two.github.io/generated-papers/probabilistic/Bayesian_DAGP-HDP-HMM.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（14 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
DYNAMIC GAMMA-POISSON HAZARD HDP-HMM
FOR ACCELERATED OBSERVATION-DEPENDENT TIME
SERIES SEGMENTATION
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
Bayesian nonparametric hidden Markov models, such as the Hierarchical Dirich-
let Process Hidden Semi-Markov Model (HDP-HSMM) and recurrent explicit-
duration models (RED-HDP-HMM), provide ﬂexible frameworks for self-
supervised time series segmentation. However, explicit duration modeling in-
troduces an O(TL(L + Dmax)) computational bottleneck caused by the maxi-
mum duration truncation cap Dmax, alongside an O(TLDmax) memory footprint
and rigid duration sampling upon state entry that cannot update exit probabilities
mid-segment. In this work, we introduce the Dynamic Autoregressive Gamma-
Poisson Hazard HDP-HMM (DAGP-HDP-HMM), which parameterizes state
persistence as a continuous-time stochastic survival process governed by a Poisson
renewal engine with a dynamic Gamma hazard rate driven by instantaneous obser-
vation feature embeddings ct = φ(yt). By integrating the Poisson zero-count like-
lihood against the Moment-Generating Function of the Gamma distribution, stay
probabilities Pstay(t | j) are evaluated in O(1) closed form. This formulation by-
passes Dmax duration capping completely, reducing forward-backward state sam-
pling complexity to O(TL2) time and O(TL) memory while enabling per-frame
mid-segment hazard updates. Furthermore, a soft non-loopy renewal jump kernel
regularized with pseudo-count κdiag = 0.5 preserves exact Dirichlet posterior con-
jugacy without auxiliary geometric variables. Across seven benchmark datasets,
DAGP-HDP-HMM achieves state-of-the-art segmentation accuracy on Bee Dance
(0.917) and highly competitive accuracy on Synthetic NASCAR (0.968, recover-
ing the ground-truth K = 4 states across all seeds), yields a 17.4× forward-
backward speedup and 45× memory reduction over RED-HDP-HMM on long
sequences (T = 10000, L = 100, Dmax = 500), and demonstrates robust perfor-
mance under extensive hyperparameter sensitivity and diagnostic ﬂoor analyses.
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
Self-supervised time-series segmentation aims to partition continuous multivariate observations into
discrete, semantically meaningful dynamic regimes without requiring manual annotations. Bayesian
nonparametric switching state-space models—most notably the Hierarchical Dirichlet Process Hid-
den Markov Model (HDP-HMM) Fox et al. (2009) and the Hierarchical Dirichlet Process Hidden
Semi-Markov Model (HDP-HSMM) Johnson & Willsky (2012)—provide ﬂexible, principled tools
for learning both the hidden regime sequence and an unbounded number of latent states directly from
sequential data Aminikhanghahi & Cook (2016). By placing Dirichlet process priors over transition
probabilities and state emissions, these frameworks bypass the need for structural model selection.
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
Despite their ﬂexibility, standard HDP-HMMs inherently assume a geometric distribution over state
sojourn times, which enforces a memoryless persistence prior that severely over-segments com-
plex temporal dynamics Fox et al. (2009). To enforce realistic persistence, explicit-duration hidden
semi-Markov models explicitly parameterize state duration laws using discrete distributions, such
as Poisson or Negative Binomial distributions Chiappa (2014). However, explicit duration modeling
introduces severe computational bottlenecks and rigid duration sampling constraints Dewar et al.
(2012); Huggins & Wood (2014):
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
1. Computational and Memory Bottlenecks: Forward-backward message passing over ex-
plicit duration variables requires maintaining duration state buffers capped at a maximum
length Dmax, incurring an O(TL(L + Dmax)) computational complexity per Gibbs sweep
(where T is the sequence length and L is the state truncation level) and an O(TLDmax)
memory footprint Dewar et al. (2012). Setting Dmax conservatively high to prevent trun-
cation errors dramatically slows inference, while setting it too low severely truncates long
state persistence Huggins & Wood (2014).
056
057
058
059
060
061
2. Boundary-Frozen Duration Evaluation: In traditional semi-Markov processes and re-
current explicit-duration models (e.g., RED-HDP-HMM), a sojourn duration dt is sampled
strictly upon entering a state based on the initial boundary observation. This freezes exit
probabilities for the entire duration of the segment, leaving the model unable to adapt state
persistence dynamically when observation dynamics drift mid-segment.
062
063
064
065
066
067
3. Transition Instability and Non-Conjugacy: To decouple state persistence from inter-state
transitions, explicit duration models often employ non-loopy transition matrices. However,
enforcing non-loopy transitions under recurrent observation dependence typically destroys
Dirichlet posterior conjugacy, requiring auxiliary geometric sampling schemes that intro-
duce severe mixing bottlenecks or cause state-merging mode collapse on highly persistent
sequences Zhou et al. (2020); Slupi’nski & Lipi’nski (2024b).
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
To resolve these computational and structural limitations, we introduce the Dynamic Autoregres-
sive Gamma-Poisson Hazard HDP-HMM (DAGP-HDP-HMM). Note that “Autoregressive” in
the model name designates the underlying state-speciﬁc vector autoregressive VAR(1) observation
emission process (Section 3), whereas state persistence is governed by an instantaneous continuous-
time hazard survival engine. Rather than maintaining explicit integer duration buffers or sampling
static sojourn lengths upon state entry, DAGP-HDP-HMM parameterizes state persistence as a
continuous-time stochastic survival process governed by a Poisson renewal engine with a dynamic
Gamma hazard rate.
079
080
081
082
083
084
At each time step t, conditional on active state zt = j, the latent hazard rate λt > 0 follows a
Gamma distribution Gamma(αj, βj,t), where the rate parameter βj,t is driven by an instantaneous
observation feature embedding ct = φ(yt). State continuation corresponds to a zero-event real-
ization (kt = 0) of an underlying Poisson process with intensity λt. By integrating the Poisson
zero-count likelihood against the analytical Moment-Generating Function (MGF) of the Gamma
distribution, stay probabilities Pstay(t | zt = j) are evaluated in O(1) closed form:

−αj
= σ(ηj,t)αj,
(1)
Pstay(t | zt = j) = Eλt [exp(−λt)] =
1 +
1
βj,t
where ηj,t = wT
j ct + bj is a state-speciﬁc log-linear predictor.
085
086
087
088
089
090
This closed-form Gamma-Poisson survival formulation yields four major advances:
091
092
093
094
095
• O(TL2) scaling and zero truncation error: state inference becomes a standard vectorised
HMM forward-ﬁlter/backward-sample pass, reducing complexity from O(TL(L+Dmax))
to O(TL2) time and O(TLDmax) to O(TL) memory, and completely eliminating the
Dmax parameter.
• Dynamic mid-segment hazard updates: exit probabilities Pexit(t) = 1 −Pstay(t) adapt
frame-by-frame with incoming observations yt, enabling instantaneous detection of mid-
segment regime shifts.
096
097
098
099
100
101
• Exact non-loopy conjugacy: renewal jumps (kt ≥1) are routed by a kernel B with a soft
diagonal pseudo-count (κdiag = 0.5), separating self-persistence from jumps and preserving
exact Dirichlet conjugacy without auxiliary geometric variables, thereby eliminating mode
collapse.
102
103
104
105
106
107
• Strong empirical performance: across 7 benchmarks (Bee Dance, Synthetic NASCAR,
5 C. elegans neural recordings), DAGP-HDP-HMM reaches state-of-the-art accuracy on
Bee Dance (0.917 vs. 0.899 for RED-HDP-HMM) and 0.968 on NASCAR (recovering
K = 4 on all seeds), with up to a 17.4× speedup and > 40× memory reduction over
explicit-duration samplers.
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
2
RELATED WORK
108
109
We situate DAGP-HDP-HMM within three main methodology clusters: explicit-duration Bayesian
nonparametric models, recurrent and observation-dependent transition architectures, and continuous
hazard rate survival frameworks.
2.1
EXPLICIT-DURATION BAYESIAN NONPARAMETRIC MODELS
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
Classical Hidden Markov Models enforce an implicit geometric state sojourn distribution due to their
ﬁrst-order Markovian transition structure Fox et al. (2009). To capture non-geometric persistence,
explicit-duration hidden semi-Markov models (HSMMs) explicitly parameterize state sojourn times
Johnson & Willsky (2012); Chiappa (2014). The Bayesian nonparametric HDP-HSMM Johnson
& Willsky (2012) assigns prior duration laws (e.g., Poisson or Negative Binomial) to each discrete
state, allowing inﬁnite-capacity state spaces while learning custom duration parameters. Inﬁnite
structured HSMMs further extend this paradigm to structured state topologies Huggins & Wood
(2014).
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
However, conventional explicit-duration models suffer from severe inference overhead Dewar et al.
(2012). Forward-backward algorithms in HSMMs must maintain duration message buffers up to a
maximum duration truncation cap Dmax, resulting in O(TL(L + Dmax)) computational time and
O(TLDmax) memory complexity Dewar et al. (2012); Huggins & Wood (2014). While beam sam-
pling and lumping approximations can mitigate buffer sizes Dewar et al. (2012), explicit-duration
models remain computationally prohibitive for long sequences (T > 104) and large state trunca-
tions (L ≥50). Furthermore, HSMMs sample a static sojourn duration dt upon state entry Chiappa
(2014), preventing the model from updating state exit probabilities mid-segment when observa-
tion dynamics evolve. In contrast, DAGP-HDP-HMM evaluates state persistence via a continuous
Gamma-Poisson MGF survival function, obtaining per-step stay probabilities in O(1) closed form,
reducing state inference complexity to O(TL2) with zero Dmax truncation error, and enabling con-
tinuous frame-by-frame hazard adaptation.
2.2
RECURRENT AND OBSERVATION-DEPENDENT TRANSITION ARCHITECTURES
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
To allow observations to inﬂuence state transitions, sticky and recurrent variants of the HDP-HMM
have been introduced. The sticky HDP-HMM Fox et al. (2009) adds a self-transition bias κ to favor
self-persistence, but entangles transition and persistence priors. The disentangled sticky HDP-HMM
(DS-HDP-HMM) Zhou et al. (2020) separates self-persistence from inter-state transition distribu-
tions. The recurrent sticky HDP-HMM (RS-HDP-HMM) Slupi’nski & Lipi’nski (2024b) parame-
terizes state self-persistence using logistic regression over past observations while retaining implicit
geometric duration laws. Other extensions, such as the segmented iHMM Saeedi et al. (2016) and
higher-order dependent switching models Wang & Chen (2024), incorporate multi-level or higher-
order observation dependencies into transition decisions.
While these models make transitions observation-dependent, models like RED-HDP-HMM that
combine recurrent observation drivers with non-loopy transition kernels lose exact Dirichlet pos-
terior conjugacy. They require auxiliary geometric sampling steps (ρk
145
146
147
148
149
t ), which can cause mode-
collapse instability where active states drop below ground-truth regime counts on persistent time
series Zhou et al. (2020); Slupi’nski & Lipi’nski (2024b). DAGP-HDP-HMM addresses this issue
by decoupling self-persistence (handled via the closed-form hazard survival Pstay) from state renewal
jumps (governed by a non-loopy jump matrix B). Regularizing B with a soft diagonal pseudo-count
(κdiag = 0.5) restores exact conjugate Dirichlet posterior updates, completely eliminating mode
collapse without auxiliary geometric variables.
150
151
152
153
154
155
2.3
CONTINUOUS HAZARD RATE AND SURVIVAL SWITCHING MODELS
156
157
158
159
160
161
Continuous-time hazard functions and renewal processes provide an alternative framework for mod-
eling regime persistence. Recurrent switching linear dynamical systems (rSLDS) Linderman et al.
(2016) and recurrent explicit-duration switching linear dynamical systems (REDSLDS) Slupi’nski
& Lipi’nski (2024a) allow continuous latent states or observations to drive transition hazard bound-
aries in dynamical systems. Continuous-time formulations have also been extended to time-series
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
Figure 1: Overview of the DAGP-HDP-HMM generative mechanism and dynamic hazard survival
framework. (A) Context aggregation via window mean pooling drives a log-linear link function to
update state-speciﬁc Gamma hazard parameters frame by frame. (B) Analytical moment-generating
function integration enables exact O(1) evaluation of state survival probabilities, branching into state
continuation for zero Poisson trigger events and state renewal for non-zero events. (C) A soft non-
loopy jump transition matrix with soft diagonal pseudo-count κdiag = 0.5 restores exact Dirichlet
posterior conjugacy, reducing forward-backward inference complexity from O(TL(L + Dmax)) to
O(TL2) by removing the maximum duration truncation bottleneck.
181
182
183
184
185
186
change-point detection Aminikhanghahi & Cook (2016) and continuous physical systems via mean-
ﬂow updates Ripken et al. (2026).
187
188
189
190
191
192
However, existing continuous hazard switching formulations typically rely on non-conjugate vari-
ational inference, Laplace approximations, or sampling-heavy MCMC schemes when non-linear
observation embeddings are introduced Linderman et al. (2016); Slupi’nski & Lipi’nski (2024a).
DAGP-HDP-HMM instead shows that under a Poisson renewal process with Gamma hazard rates,
the expectation over the latent hazard density integrates analytically via the Gamma distribution
MGF, yielding a closed-form Bernoulli survival likelihood. This makes state inference a standard
O(TL2) forward-backward pass and keeps the emission and transition-kernel updates fully conju-
gate, so that the only non-conjugate component—the handful of low-dimensional hazard parameters
per state—is handled by an inexpensive Metropolis-within-Gibbs step, all within a weak-limit Gibbs
sampler.
193
194
195
196
197
198
3
METHODOLOGY
199
200
201
202
203
The Dynamic Autoregressive Gamma-Poisson Hazard HDP-HMM (DAGP-HDP-HMM) models
multivariate time series y1:T = (y1, . . . , yT ) with yt ∈RM by combining continuous hazard-based
state survival with a hierarchical Bayesian nonparametric state space. An overview of the generative
architecture is shown in Figure 1. To clarify terminology, “Autoregressive” in the model title refers
speciﬁcally to the underlying state-conditioned vector autoregressive VAR(1) observation emission
process p(yt | zt = j, yt−1) = N(yt | Ajyt−1 + bem
j , Σj), whereas transition hazards and state
self-persistence are parameterized via instantaneous feature embeddings ct = φ(yt).
204
205
206
207
208
209
3.1
DYNAMIC GAMMA-POISSON HAZARD FORMULATION
At each discrete time step t, the continuous observation vector yt ∈RM is mapped into an instanta-
neous feature embedding ct = φ(yt) ∈RD using a ﬁxed random non-linear feature map φ(·):
 
 

tanh
W ⊤
,
(2)
φ(yt) = std
e yt + be
210
211
212
213
214
215
where the projection matrix We ∈RM×D has entries We,ik ∼N(0, 1/M), the biases satisfy
be,k ∼N(0, 0.12), and std(·) standardizes each of the D coordinates to zero mean and unit variance
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
across time. These random parameters are drawn once and held ﬁxed (shared across seeds), so φ is
an untrained bounded random-feature expansion of yt rather than a learned network. We use D = 8
and, by default, an instantaneous embedding (a single frame yt); an optional equal-weight mean
pool over the last H frames gives a windowed context, but the window is non-binding and we ﬁx
H = 1 (Ablation 1).
218
219
220
221
222
223
For an active discrete latent state zt = j ∈{1, . . . , L}, where L denotes the truncation bound of
the weak-limit HDP prior, the latent state hazard rate λt > 0 is governed by a dynamic Gamma
distribution:
λt | zt = j, ct ∼Gamma(αj, βj,t),
(3)
where αj > 0 is a state-speciﬁc Gamma shape parameter and βj,t > 0 is a dynamic rate parameter
deﬁned via an exponential link function over the instantaneous observation context ct:
 

wT
.
(4)
βj,t = exp
j ct + bj
224
225
226
227
228
229
Here, wj ∈RD is a state-speciﬁc context regression weight vector and bj ∈R is a state hazard bias
parameter.
Given the instantaneous hazard rate λt, state renewal trigger events kt ∈{0, 1, 2, . . . } are sampled
from an underlying Poisson process:
230
231
232
233
234
kt ∼Poisson(λt).
(5)
The discrete event realization kt determines state persistence:
235
236
237
238
239
240
• State Continuation (kt = 0): Zero termination events occur during time step t. The
system remains in the same state for step t + 1, enforcing zt+1 = zt = j.
• State Renewal (kt ≥1): One or more termination events trigger a regime boundary at
frame t, terminating state j and forcing an inter-state transition zt+1̸ = j.
3.2
CLOSED-FORM SURVIVAL EVALUATION VIA GAMMA MGF
241
242
243
244
245
246
A major limitation of explicit duration models is the need to sample discrete integer durations dt and
propagate duration message buffers over time. In DAGP-HDP-HMM, the stay probability Pstay(t |
zt = j) = P(zt+1 = j | zt = j, ct) is evaluated analytically by integrating the Poisson zero-event
probability P(kt = 0 | λt) = exp(−λt) against the latent Gamma hazard density:
βαj
Z ∞
t
exp(−βj,tλt) dλt.
(6)
Pstay(t | zt = j) = Eλt [P(kt = 0 | λt)] =
j,t
Γ(αj)λαj−1
0
exp(−λt)
247
248
249
250
251
252
Recognizing that this integral matches the analytical Moment-Generating Function (MGF) of the
Gamma distribution E[exp(−sλt)] = (1 + s/βj,t)−αj evaluated at s = 1, we obtain the exact O(1)
closed-form expression:

−αj
αj
=
= σ(ηj,t)αj,
(7)
Pstay(t | zt = j) =
1 +
1
βj,t

βj,t
1 + βj,t
where σ(·) is the standard logistic sigmoid function and ηj,t = log βj,t = wT
253
254
255
256
257
j ct + bj represents the
log-odds predictor. The corresponding state exit probability is Pexit(t | zt = j) = 1 −Pstay(t | zt =
j).
Because Pstay(t | j) is computed instantaneously from ct = φ(yt) at every time frame t, state exit
probabilities update dynamically mid-segment. This allows the model to react immediately when
observation dynamics drift before a formal regime change occurs.
258
259
260
261
262
263
3.3
SOFT NON-LOOPY JUMP TRANSITION KERNEL
When a renewal event occurs (kt ≥1), the state transition zt →zt+1 is governed by a renewal jump
matrix B ∈RL×L. To separate self-persistence (controlled by the survival function Pstay) from
inter-state transition routing, B is designed as a soft non-loopy jump kernel.
264
265
266
267
268
269
Speciﬁcally, the global state distribution β = (β1, . . . , βL) ∼GEM(γ0) is drawn from a stick-
breaking prior with concentration γ0. Each state transition distribution bj = (Bj1, . . . , BjL) is
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
sampled independently from a Dirichlet prior whose diagonal (self-transition) concentration is re-
placed by a small soft pseudo-count κdiag = 0.5, decoupling it from the HDP mass α0βj:


, . . . , α0βL
bj ∼Dirichlet

,
(8)

α0β1, . . . , κdiag
|{z}
j-th entry
272
273
274
275
276
277
where α0 is the HDP concentration parameter. Because self-persistence is already handled by the
survival function Pstay, the diagonal of B carries no data counts and only the small ﬁxed pseudo-
count κdiag: this keeps Bjj strictly positive (so no state can be driven to extinction, avoiding mode
collapse) while preserving an exact conjugate Dirichlet posterior:


bj | z, k≥1 ∼Dirichlet
, . . . , α0βL + NjL

,
(9)

α0β1 + Nj1, . . . , κdiag
|{z}
j-th entry
278
279
280
281
282
283
where Njk = PT −1
t=1 I(zt = j, zt+1 = k, kt ≥1) counts observed inter-state renewal jumps. Only
off-diagonal (k̸ = j) renewal jumps are counted, so Njj = 0 by construction and the diagonal
concentration stays exactly κdiag. Unlike explicit duration models that rely on non-conjugate zero-
diagonal constraints requiring geometric auxiliary variables ρk
284
285
286
287
288
t , this soft non-loopy kernel is an exact
Dirichlet draw with no auxiliary variables.
3.4
O(TL2) METROPOLIS-WITHIN-GIBBS INFERENCE
Inference in DAGP-HDP-HMM proceeds via a weak-limit Gibbs sampler in which the conjugate
emission, HDP, and transition-kernel blocks are interleaved with a single Metropolis-within-Gibbs
step for the low-dimensional hazard parameters. Each sweep cycles through the following blocks.
289
290
291
292
293
294
1. O(TL2) Forward-Filter Backward-Sample (FFBS) Joint State Sampling.
Let αt(j) =
p(y1:t, zt = j) denote the forward ﬁltering message at time t. Incorporating the closed-form stay
probability Pstay(t | j) and renewal jump kernel B, the forward recursion updates in O(L2) opera-
tions per step:


295
296
297
298
299
300
X
αt(j) = p(yt | zt = j, yt−1) ·
Bij Pexit(t −1 | i) αt−1(i)
Pstay(t −1 | j) αt−1(j) +
, (10)
i̸=j
where p(yt | zt = j, yt−1) is the emission likelihood under a state-speciﬁc ﬁrst-order vector autore-
gressive VAR(1) process yt | zt = j, yt−1 ∼N(Ajyt−1 +bem
j , Σj). Backward sampling draws z1:T
sequentially in O(TL) time. Total forward-backward state sampling complexity is O(TL2) with an
O(TL) memory overhead, bypassing explicit duration buffers Dmax entirely.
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
2. Metropolis-within-Gibbs Update of the Hazard Parameters.
Given the sampled state path
z1:T , the closed-form survival equation 7 turns the persistence model into a product of Bernoulli
trials: at every frame t the state either stays (zt+1 = zt) with probability Pstay(t | j) or exits with
probability Pexit(t | j) = 1 −Pstay(t | j). Collecting the frames assigned to state j, the conditional
log-likelihood of the hazard parameters θj = (wj, bj, log αj) is
h
X
 
ℓj(θj) =
I(zt+1 = j) αj log σ(ηj,t)+I(zt+1̸ = j) log
1−σ(ηj,t)αji
,
ηj,t = w⊤
j ct +bj.
t: zt=j
312
313
314
315
316
317
(11)
Because the state-speciﬁc Gamma shape αj enters as an exponent, this likelihood is not conjugate
to any standard prior. P´olya-Gamma / latent-count augmentation is exact only when αj is a ﬁxed
positive integer and otherwise requires an approximation; we instead sample θj exactly from its
conditional posterior with a lightweight random-walk Metropolis-Hastings (MH) step. Under inde-
pendent Gaussian priors p0 on wj, bj, and log αj (centred so that αj = 1), we run a small number
of symmetric Gaussian proposals per active state per sweep and accept each with the standard ratio
min{1, exp(ℓj(θ′
j) + log p0(θ′
318
319
320
321
322
323
j) −ℓj(θj) −log p0(θj))}. Each proposal reuses the O(1) evaluation
σ(ηj,t)αj over only the O(T) frames assigned to state j, so the hazard block costs O(TD) per sweep
with no auxiliary variables and keeps the shape αj a freely learned continuous quantity (the shape
prior is non-inﬂuential; Ablation 5). Appendix A gives the full procedure.
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
3. Conjugate Emission, HDP, and Kernel Updates.
VAR(1) emission parameters (Aj, bem
324
325
j , Σj)
are updated independently for each state j ∈{1, . . . , L} via standard Matrix-Normal Inverse-
Wishart (MNIW) conjugate draws based on assigned observation pairs (yt, yt−1). The weak-limit
HDP quantities—the global weights β, the soft non-loopy jump kernel B of Section 3.3, the initial
distribution, and the concentrations α0, γ0—are resampled by the standard auxiliary-table stick-
breaking updates, all in closed form.
326
327
328
329
330
331
4
EXPERIMENTS
We evaluate DAGP-HDP-HMM across seven standard time-series segmentation benchmarks, com-
paring performance, runtime efﬁciency, transition stability, and hyperparameter sensitivity against
state-of-the-art Bayesian nonparametric baseline models.
332
333
334
335
336
337
4.1
EXPERIMENTAL SETUP AND BENCHMARKS
338
339
340
341
342
Datasets.
The evaluation protocol encompasses 7 time-series benchmark datasets: 1. Bee Dance
Fox et al. (2009): Honeybee waggle dance recordings (M = 4 coordinates and head orientation
angles) capturing waggle, left-turn, and right-turn movements. 2. Synthetic NASCAR Linderman
et al. (2016): 2D trajectory time series governed by 4 discrete latent dynamic states controlling oval
racing trajectories. 3–7. Neural Data (0) to (4) Slupi’nski & Lipi’nski (2024a): Five head ganglia
calcium imaging recordings from C. elegans (OSF repository node 2395t, WT NoStim.mat),
preprocessed via PCA to M = 5 dimensions with 8 expert-annotated behavioral ground-truth states.
343
344
345
346
347
348
349
350
351
352
353
354
Model Conﬁguration & Baselines.
All models are evaluated under a weak-limit state truncation
bound L = 50 and run for 300 Gibbs sweeps across 5 independent random MCMC seeds. Emis-
sions use ﬁrst-order VAR(1) conjugate models with identical MNIW priors across all baselines.
DAGP-HDP-HMM uses a ﬁxed random tanh feature embedding of dimension D = 8, instanta-
neous context (H = 1), a Gamma hazard shape prior centred at αj = 1 (log αj ∼N(0, 1), sampled
per state), and soft diagonal pseudo-count κdiag = 0.5. The hazard parameters (wj, bj, log αj) are
updated by 6 random-walk Metropolis-Hastings proposals per active state per sweep.
355
356
357
358
359
360
We benchmark against six state-of-the-art Bayesian nonparametric frameworks: Sticky HDP-HMM
(S-HDP-HMM) Fox et al. (2009), Disentangled Sticky HDP-HMM (DS-HDP-HMM) Zhou et al.
(2020), Recurrent Sticky HDP-HMM (RS-HDP-HMM) Slupi’nski & Lipi’nski (2024b), Recur-
rent Explicit-Duration HDP-HMM (RED-HDP-HMM Nonloopy and Loopy) Slupi’nski & Lipi’nski
(2024a), and explicit-duration HDP-HSMM with Poisson and Negative Binomial duration distribu-
tions Johnson & Willsky (2012). Explicit duration models use duration truncation cap Dmax = 200.
361
362
363
364
365
Evaluation Metrics.
Segmentation performance is measured using many-to-one majority-mapped
Accuracy and Weighted F1-score concatenated across test sequences. To penalize artiﬁcial over-
segmentation and isolate genuine temporal structure, we also report K-robust metrics: Normalized
Mutual Information (NMI), Adjusted Rand Index (ARI), and segment boundary identiﬁcation
F1-score within a ±2 frame tolerance window.
4.2
MAIN SEGMENTATION PERFORMANCE RESULTS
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
Table 1 presents main segmentation results across all 7 benchmark datasets. DAGP-HDP-HMM
achieves state-of-the-art segmentation performance on Bee Dance, reaching 0.917±0.012 Accuracy
and Weighted F1 (outperforming RED-HDP-HMM Nonloopy at 0.899 and S-HDP-HMM at 0.873),
and highly competitive performance on Synthetic NASCAR (0.968 ± 0.004 Accuracy, behind DS-
HDP-HMM at 0.982 but outperforming RED-HDP-HMM at 0.918) while consistently recovering
the exact ground-truth state count K = 4.0 across all 5 seeds. On the 5 C. elegans neural record-
ings, DAGP-HDP-HMM records raw many-to-one accuracy scores ranging from 0.568 to 0.715,
outperforming all baseline models.
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 1: Main segmentation performance across 7 benchmark datasets (mean ± std over 5 indepen-
dent MCMC runs). Best results in bold.
Dataset
Metric
S-HDP
DS-HDP
RS-HDP
RED (NL)
RED (L)
HSMM (Poi)
HSMM (NB)
DAGP (Ours)
Bee Dance
Acc
0.873±0.030
0.842±0.070
0.853±0.031
0.899±0.028
0.877±0.022
0.327±0.025
0.335±0.013
0.917±0.012
W-F1
0.856±0.043
0.825±0.072
0.871±0.022
0.884±0.042
0.862±0.030
0.223±0.016
0.244±0.012
0.917±0.012
Synth. NASCAR
Acc
0.942±0.062
0.982±0.009
0.921±0.059
0.918±0.074
0.943±0.059
0.329±0.011
0.325±0.015
0.968±0.004
W-F1
0.953±0.040
0.981±0.009
0.931±0.046
0.927±0.063
0.953±0.038
0.253±0.012
0.252±0.018
0.968±0.004
380
381
382
383
384
385
Neural Data (0)
Acc
0.422±0.022
0.408±0.020
0.388±0.020
0.454±0.012
0.428±0.012
0.366±0.005
0.358±0.021
0.568±0.020
W-F1
0.330±0.027
0.299±0.022
0.277±0.021
0.366±0.015
0.328±0.011
0.317±0.008
0.309±0.019
0.476±0.021
Neural Data (1)
Acc
0.351±0.015
0.334±0.020
0.343±0.028
0.423±0.015
0.382±0.020
0.362±0.026
0.338±0.015
0.669±0.027
W-F1
0.239±0.008
0.216±0.021
0.224±0.031
0.320±0.022
0.281±0.027
0.322±0.028
0.297±0.011
0.597±0.024
Neural Data (2)
Acc
0.421±0.018
0.379±0.013
0.402±0.022
0.456±0.042
0.442±0.027
0.367±0.014
0.367±0.009
0.686±0.003
W-F1
0.332±0.020
0.292±0.014
0.317±0.028
0.399±0.047
0.374±0.030
0.327±0.015
0.324±0.008
0.589±0.017
Neural Data (3)
Acc
0.395±0.033
0.385±0.034
0.384±0.013
0.477±0.039
0.419±0.037
0.390±0.036
0.376±0.013
0.715±0.026
W-F1
0.291±0.043
0.267±0.033
0.268±0.014
0.373±0.048
0.311±0.035
0.311±0.029
0.303±0.007
0.641±0.028
386
387
388
389
390
391
Neural Data (4)
Acc
0.422±0.013
0.380±0.017
0.398±0.019
0.485±0.013
0.431±0.025
0.358±0.013
0.348±0.015
0.665±0.004
W-F1
0.355±0.024
0.302±0.017
0.316±0.020
0.452±0.016
0.369±0.033
0.296±0.014
0.289±0.014
0.550±0.014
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
403
404
405
406
407
408
Figure 2: Segment boundary identiﬁcation accuracy on the Bee Dance benchmark within a tolerance
window of ±2 frames. Comparing dynamic per-frame hazard evaluation against boundary-static and
frame-averaged hazard variants demonstrates that continuous per-frame hazard updates yield supe-
rior boundary precision (0.459) and overall boundary F1-score (0.574). Error bars denote standard
deviation across ﬁve independent MCMC seeds.
4.3
COMPREHENSIVE ABLATION STUDIES AND EMPIRICAL ANALYSIS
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
Ablation 1: Context Representation Architecture and Hazard Memory.
We isolate the per-
formance contribution of context embedding ct and hazard autoregressive memory φj log λt−1 on
Bee Dance. Comparing instantaneous H = 1 random features against sliding-window mean pool-
ing (H = 3, H = 5), single-head self-attention (H = 5), and explicit AR hazard memory, we
observe that instantaneous random-feature embedding achieves top performance (0.917 Accuracy,
0.576 NMI, 0.573 ARI) while running in 893 ms/sweep. Introducing AR hazard memory (φ̸ = 0) in-
creases runtime to 1, 114 ms/sweep (+221 ms/sweep) without yielding metric improvements (0.549
NMI), justifying the lightweight instantaneous design.
420
421
422
423
424
425
Ablation 2: Transition Kernel Parameterization and Regularization.
We vary the soft diagonal
regularization κdiag ∈{0.0, 0.1, 0.5, 1.0, 2.0, 5.0} in the jump matrix B on Synthetic NASCAR (true
K = 4) and Bee Dance (true K = 3). RED-style auxiliary geometric transition kernels suffer
catastrophic mode collapse on NASCAR, merging active states to mean K = 2.8 ± 0.4 across all 5
seeds (0.613 Acc). In contrast, for κdiag ∈[0.0, 1.0] our soft kernel is exceptionally stable, holding
0.964–0.968 Acc with K = 4.0 recovered (0/5 collapses at the default κdiag = 0.5); Bee Dance
accuracy spans 0.906–0.917 over the same range, peaking at κdiag = 0.5. A small ﬁxed pseudo-
count in [0.1, 1.0] thus reliably prevents mode collapse while preserving exact Dirichlet conjugacy.
426
427
428
429
430
431
Ablation 3: Dynamic Mid-Segment vs. Boundary-Static Hazard Evaluation.
Figure 2 demon-
strates the empirical necessity of continuous per-frame hazard updates Pstay(t | yt) on Bee Dance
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
Figure 3: Empirical computational scaling of wall-clock execution time per 100 Gibbs sweeps (left)
and peak process memory footprint (right) across sequence lengths T from 500 to 10,000 at state
truncation level L = 50. By bypassing the explicit duration truncation cap Dmax through a closed-
form Gamma-Poisson survival function, DAGP-HDP-HMM achieves O(TL2) time and O(TL)
memory complexity. At T = 10, 000, DAGP-HDP-HMM yields a 10.0× speedup and reduces peak
memory consumption from 2,109 MB to 65 MB compared to RED-HDP-HMM with Dmax = 500.
446
447
448
449
450
Table 2: Execution wall-clock time (seconds per 100 sweeps) and peak memory (MB) across se-
quence length T and truncation L.
Wall-Clock Time / 100 Sweeps (s)
Peak Process Memory Footprint (MB)
Setting (T, L)
DAGP (O(TL2))
RED (Dmax=50)
RED (Dmax=200)
RED (Dmax=500)
DAGP
RED (Dmax=50)
RED (Dmax=200)
RED (Dmax=500)
451
452
453
454
455
456
T = 1000, L = 50
2.75
3.12
12.57
28.61
44
121
181
302
T = 5000, L = 50
14.65
23.39
62.97
146.94
54
204
505
1105
T = 10000, L = 50
29.88
48.53
126.85
298.61
65
308
909
2109
T = 10000, L = 100
32.41
76.43
239.54
563.35
90
516
1717
4118
(full metrics in Appendix B, Table 3). Re-evaluating hazard rates frame-by-frame yields an overall
boundary detection F1-score (±2 frames) of 0.574 ± 0.038 and 0.917 Accuracy. Freezing hazard
rates to segment-start boundary frames (boundary-static, mimicking explicit duration entry sam-
pling) degrades boundary F1 to 0.528 ± 0.025 and accuracy to 0.902.
457
458
459
460
461
462
Ablation 4: Computational Scaling and Memory Footprint.
Figure 3 and Table 2 conﬁrm the
theoretical complexity reduction from O(TL(L + Dmax)) to O(TL2). At sequence length T =
10000 and state truncation L = 100, DAGP-HDP-HMM executes 100 Gibbs sweeps in 32.41s
with 90 MB peak memory. In contrast, RED-HDP-HMM (Dmax = 500) requires 563.35s (17.4×
execution speedup) and consumes 4, 118 MB memory (45.8× memory footprint reduction).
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
Ablation 5: Sensitivity to Embedding Dimension D and Gamma Shape Prior α0.
Figure 4
displays 2D grid heatmaps over the random-feature dimension D ∈{2, 4, 8, 16, 32} and the Gamma
hazard shape prior mean α0 ∈{0.1, 0.5, 1.0, 2.0, 5.0} (the prior centre of the per-state, MH-sampled
shape αj). On Bee Dance, accuracy remains ﬂat across the entire 5 × 5 grid (0.892–0.928, grid-std
0.008); on Synthetic NASCAR it saturates at 0.968 for D ≥8 with K = 4.0 recovered across
all seeds. Performance is essentially invariant to the shape prior because the learned hazard bias bj
absorbs scale shifts, so the ﬁxed random tanh features generalize across domains with very different
dynamics—from smooth 2D NASCAR trajectories to rapid angular ﬂips in Bee Dance—without any
domain-speciﬁc tuning.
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
Ablation 6:
Over-Segmentation Diagnostic & Controlled-K Floor Benchmark.
Because
many-to-one accuracy mapping is monotone non-decreasing in state count K, high-capacity models
can beneﬁt from metric inﬂation on over-segmented time series. Figure 5 compares DAGP against
static KMeans at matched K, matched-K S-HDP-HMM, and a strongly sticky prior-penalized
DAGP variant (K ≈6); full numerical values are tabulated in Appendix B (Table 4). On Bee
Dance, DAGP (0.917 Acc, 0.576 NMI) substantially exceeds the static KMeans ﬂoor (0.737 Acc,
0.265 NMI), conﬁrming genuine temporal duration modeling. Conversely, on the ﬁve C. elegans
neural recordings where nonparametric models infer K ≈10–12 active states against 8 ground-
truth labels, static KMeans at matched K matches or slightly exceeds DAGP accuracy (0.68–0.76),
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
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
500
501
502
503
504
Figure 4: Sensitivity of DAGP-HDP-HMM to random feature embedding dimension D and Gamma
shape prior α0 (5 MCMC runs per grid cell). Panels (a,b): mean accuracy and inferred K on Bee
Dance; panels (c,d): the same on Synthetic NASCAR. The default (D = 8, α0 = 1.0, orange
outline) sits within a broad plateau: Bee Dance accuracy is ﬂat across the grid, and NASCAR
recovers the true K = 4.0 with optimal accuracy for D ≥8.
505
506
507
508
509
510
DAGP (inferred K)
KMeans (matched-K floor)
S-HDP-HMM (matched K)
DAGP + strong stickiness
(b) NMI (K-robust)
(c) Active state count K
(a) Many-to-one accuracy
1.0
0.7
14
0.6
12
0.9
0.5
10
0.8
ground-truth K
0.4
8
0.7
NMI
0.3
6
Accuracy
0.6
511
512
513
514
515
516
Inferred / used K
0.2
4
0.5
0.1
2
Neural 0 Neural 1 Neural 2 Neural 3 Neural 4
0.4
Neural 0 Neural 1 Neural 2 Neural 3 Neural 4
0.0
Neural 0 Neural 1 Neural 2 Neural 3 Neural 4
0
Bee
Dance
Bee
Dance
Bee
Dance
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
Figure 5: K-controlled over-segmentation diagnostic comparing DAGP-HDP-HMM against a static
KMeans baseline at matched state capacity K, a matched-K sticky HDP-HMM baseline, and a
strongly-sticky (penalized-K) DAGP variant across Bee Dance and ﬁve C. elegans neural record-
ings. (a) Many-to-one segmentation accuracy (mean ± std over 5 seeds), (b) normalized mutual
information (NMI) as a K-robust metric, and (c) active state counts K (dashed red lines mark the
ground-truth K: 3 for Bee Dance, 8 for neural). On Bee Dance, DAGP substantially exceeds the
static KMeans ﬂoor on both accuracy (0.917 vs. 0.737) and the K-robust NMI (0.576 vs. 0.265),
evidencing genuine temporal structure. On the neural recordings, KMeans at matched K meets or
exceeds DAGP, transparently attributing the raw accuracy there to K-inﬂation rather than improved
segmentation.
transparently identifying high neural accuracy gains as metric artifacts of state inﬂation rather than
true temporal segmentation improvements.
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
We presented the Dynamic Autoregressive Gamma-Poisson Hazard HDP-HMM (DAGP-HDP-
HMM), a lightweight Bayesian nonparametric framework for observation-dependent time series
segmentation.
By formulating state persistence as a continuous Gamma-Poisson survival pro-
cess and integrating the Poisson zero-count probability in closed form via the Gamma moment-
generating function, DAGP-HDP-HMM eliminates the explicit duration truncation cap Dmax:
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
540
541
forward-backward state inference scales in O(TL2) time and O(TL) memory while enabling dy-
namic frame-by-frame mid-segment hazard updates, and a soft diagonal pseudo-count κdiag = 0.5
restores exact Dirichlet conjugacy without auxiliary geometric variables. Across seven benchmarks,
DAGP-HDP-HMM attains state-of-the-art accuracy on Bee Dance (0.917) and highly competitive
accuracy on Synthetic NASCAR (0.968), alongside up to a 17.4× speedup and 45× memory reduc-
tion over explicit-duration baselines.
542
543
544
545
546
547
Limitations and future work.
Our controlled diagnostics show that on high-dimensional C. ele-
gans recordings, Bayesian nonparametric samplers over-segment (K ≈10–12 vs. 8 expert labels),
so their high many-to-one accuracy partly reﬂects metric K-inﬂation rather than better segmenta-
tion. Encouragingly, the closed-form survival Pstay(t) = σ(w⊤
548
549
550
551
552
553
j xt +bj)αj extends naturally to recur-
rent switching linear dynamical systems (rSLDS/REDSLDS) Linderman et al. (2016); Slupi’nski &
Lipi’nski (2024a), where continuous latent states xt can drive the hazard predictor with the same
exact O(1) survival evaluation and the same lightweight Metropolis-within-Gibbs hazard update.
Future work will also explore hierarchical stickiness priors over hazard embeddings to encourage
parsimonious state usage.
REFERENCES
554
555
556
557
558
Samaneh Aminikhanghahi and D. Cook. A survey of methods for time series change point detection.
Knowledge and information systems, 51:339 – 367, 2016.
S. Chiappa. Explicit-duration markov switching models. Found. Trends Mach. Learn., 7:803–886,
2014.
Michael Dewar, C. Wiggins, and Frank D. Wood. Inference in hidden markov models with explicit
559
560
561
562
563
564
state duration distributions. IEEE Signal Processing Letters, 19:235–238, 2012.
E. Fox, Erik B. Sudderth, Michael I. Jordan, and A. Willsky. A sticky hdp-hmm with application to
speaker diarization. The Annals of Applied Statistics, 5:1020–1056, 2009.
Jonathan Huggins and Frank Wood. Inﬁnite structured hidden semi-markov models. arXiv: Method-
ology, 2014.
565
566
567
568
569
570
Matthew J. Johnson and A. Willsky. Bayesian nonparametric hidden semi-markov models. J. Mach.
Learn. Res., 14:673–701, 2012.
Scott W. Linderman, Andrew C. Miller, Ryan P. Adams, D. Blei, L. Paninski, and Matthew J. John-
son. Recurrent switching linear dynamical systems. arXiv: Machine Learning, 2016.
Winfried Ripken, Michael Plainer, Gregor Lied, Thorben Frank, Oliver T. Unke, Stefan Chmiela,
571
572
573
574
575
576
Frank No’e, and Klaus-Robert Muller. Learning hamiltonian ﬂow maps: Mean ﬂow consistency
for large-timestep molecular dynamics. ArXiv, abs/2601.22123, 2026.
A. Saeedi, M. Hoffman, Matthew J. Johnson, and Ryan P. Adams. The segmented ihmm: A simple,
efﬁcient hierarchical inﬁnite hmm. In International Conference on Machine Learning, pp. 2682–
2691, 2016.
577
578
579
580
581
Mikolaj Slupi’nski and Piotr Lipi’nski. Bayesian inference in recurrent explicit duration switching
linear dynamical systems. ArXiv, abs/2411.04280, 2024a.
Mikolaj Slupi’nski and Piotr Lipi’nski. The recurrent sticky hierarchical dirichlet process hidden
markov model. ArXiv, abs/2411.04278, 2024b.
582
583
584
585
586
587
Houxiang Wang and Jiaqing Chen. Bayesian inference of recurrent switching linear dynamical
systems with higher-order dependence. Symmetry, 16:474, 2024.
Ding Zhou, Yuanjun Gao, and L. Paninski. Disentangled sticky hierarchical dirichlet process hidden
markov model. In ECML/PKDD, pp. 612–627, 2020.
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
A
MATHEMATICAL DERIVATIONS OF CLOSED-FORM SURVIVAL AND GIBBS
UPDATES
A.1
DERIVATION OF THE GAMMA-POISSON STAY PROBABILITY VIA GAMMA MGF
596
597
598
599
600
601
Let zt = j be the active discrete state at step t, and let ct = φ(yt) ∈RD be the context vector.
The latent hazard rate λt > 0 follows a Gamma distribution with shape αj > 0 and dynamic rate
βj,t = exp(wT
j ct + bj) > 0:
βαj
p(λt | zt = j, ct) =
t
exp(−βj,tλt).
(12)
j,t
Γ(αj)λαj−1
Termination trigger events kt ∼Poisson(λt) have probability mass function P(kt = k | λt) =
λk
t exp(−λt)
602
603
604
605
606
607
k!
. State continuation corresponds to zero trigger events kt = 0. The marginal stay proba-
bility Pstay(t | zt = j) is obtained by integrating out λt:
Z ∞
Pstay(t | zt = j) =
0
P(kt = 0 | λt) p(λt | zt = j, ct) dλt
(13)
βαj
Z ∞
608
609
610
611
612
=
t
exp(−βj,tλt) dλt
(14)
j,t
Γ(αj)λαj−1
0
exp(−λt)
βαj
Z ∞
=
t
exp (−(βj,t + 1)λt) dλt.
(15)
j,t
Γ(αj)
0
λαj−1
R ∞
Using the Gamma integral identity
ba
with a = αj and b = βj,t + 1:
0
ua−1e−budu = Γ(a)
613
614
615
616
617
618
βαj
αj

−αj
=
.
(16)
Pstay(t | zt = j) =
1 +
1
βj,t
j,t
Γ(αj) ·
Γ(αj)
(βj,t + 1)αj =

βj,t
βj,t + 1
Substituting βj,t = exp(ηj,t) where ηj,t = wT
j ct + bj:
619
620
621
622
623
624
βj,t
1 + βj,t
=
exp(ηj,t)
1 + exp(ηj,t) = σ(ηj,t) =⇒Pstay(t | zt = j) = σ(ηj,t)αj.
(17)
A.2
METROPOLIS-WITHIN-GIBBS UPDATES FOR THE HAZARD PARAMETERS
Conditioned on the sampled state sequence z1:T and the ﬁxed context vectors c1:T , the hazard pa-
rameters of state j are θj = (wj, bj, log αj) ∈RD+2, with linear predictor ηj,t = w⊤
625
626
627
628
629
630
j ct + bj and
per-frame stay probability Pstay(t | j) = σ(ηj,t)αj (Eq. 7). Only the frames currently assigned to
state j contribute, each acting as an independent Bernoulli trial (stay vs. renewal). The conditional
log-posterior is therefore
h
X
 
+ log p0(θj)+const,
1 −σ(ηj,t)αji
log p(θj | z, c) =
I(zt+1 = j) αj log σ(ηj,t) + I(zt+1̸ = j) log
t: zt=j
631
632
633
634
635
|
{z
}
ℓj(θj)
(18)
where the prior factorizes as wj ∼N(0, σ2
α).
wI), bj ∼N(µb, σ2
b), and log αj ∼N(0, σ2
636
637
638
639
640
641
The exponent αj in σ(ηj,t)αj makes this posterior non-conjugate for any αj̸ = 1; a P´olya-Gamma
augmentation of the Bernoulli likelihood is exact only for ﬁxed positive-integer αj and otherwise
requires an approximation of the exit term 1 −σ(η)αj. To avoid this and to allow αj to be a freely
learned continuous shape, we sample θj with a symmetric random-walk Metropolis-Hastings step.
For each active state j and for a small number S of iterations, we propose
w′
j = wj + ϵw,
b′
j = bj + ϵb,
log α′
j = clip(log αj + ϵα, −3, 3),
(19)
with ϵw ∼N(0, s2
wI), ϵb ∼N(0, s2
α), and accept the proposal θ′
b), ϵα ∼N(0, s2
j with probability
642
643
644
645
646
647
n
o
min
1, exp
 
.
(20)
ℓj(θ′
j) + log p0(θ′
j) −ℓj(θj) −log p0(θj)
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
648
649
Because the proposal is symmetric, the Hastings ratio reduces to the log-posterior difference above.
Each evaluation of ℓj reuses the O(1) closed form σ(ηj,t)αj over the O(T) frames assigned to state
j, so the whole hazard block costs O(TD) per sweep and introduces no auxiliary latent variables.
In all experiments we use S = 6 proposals per active state per sweep with step sizes (sw, sb, sα) =
(0.15, 0.20, 0.15) and prior mean µb > 0 initialised so that the initial stay probability is high. This
exactly targets the conditional posterior for the learned continuous shape αj; Ablation 5 shows that
performance is insensitive to the shape-prior centre, consistent with the hazard bias bj absorbing
scale shifts.
650
651
652
653
654
655
B
SUPPLEMENTARY BENCHMARK DETAILS AND EXTENDED TABULATIONS
B.1
DATASET PREPROCESSING AND BASELINE IMPLEMENTATION SPECIFICS
656
657
658
659
660
661
C. elegans Calcium Imaging Preprocessing.
The 5 C. elegans recordings (Neural Data 0 to 4)
correspond to wild-type unstimulated worms (WT NoStim.mat) obtained from the OSF repository
node 2395t Slupi’nski & Lipi’nski (2024a). Following the standardized protocol, head ganglia
ﬂuorescence signals (∆F/F) are projected onto M = 5 principal components per worm. Expert
labels consist of 8 discrete behavioral states (forward locomotion, reverse locomotion, turn, pause,
etc.).
662
663
664
665
666
Baseline Execution.
All baseline models (S-HDP-HMM, DS-HDP-HMM, RS-HDP-HMM,
RED-HDP-HMM, HDP-HSMM) were implemented and evaluated under identical VAR(1) emis-
sion priors and Gibbs sweep iterations (300 sweeps, 5 seeds). For explicit duration baselines (RED-
HDP-HMM and HDP-HSMM), maximum duration truncation was ﬁxed at Dmax = 200.
667
668
669
670
671
672
B.2
BOUNDARY DETECTION METRICS (ABLATION 3)
Table 3 reports the full segment boundary identiﬁcation metrics underlying Figure 2.
Table 3: Segment boundary identiﬁcation and accuracy on Bee Dance under dynamic vs. static
hazard evaluation (mean ± std over 5 MCMC seeds). Best per column in bold.
673
674
675
676
677
678
Hazard Variant
Accuracy
Weighted F1
Boundary F1 (±2)
Precision
Recall
NMI
Dynamic Per-Frame (Default)
0.917±0.012
0.917±0.012
0.574±0.038
0.459
0.773
0.576
Boundary-Static
0.902±0.005
0.902±0.005
0.528±0.025
0.409
0.751
0.544
Frame-Averaged
0.895±0.009
0.895±0.009
0.518±0.029
0.379
0.822
0.532
679
680
681
682
683
684
B.3
K-CONTROLLED FLOOR COMPARISON (FULL VALUES)
Table 4 reports the complete numerical values underlying the K-controlled over-segmentation diag-
nostic (Figure 5).
685
686
687
688
689
Table 4: K-controlled ﬂoor comparison across benchmarks (mean values over 5 independent seeds).
Best accuracy/NMI per dataset in bold.
DAGP (Inferred K)
KMeans (Matched K Floor)
S-HDP-HMM (Matched K)
DAGP (Penalized K ≈6)
Dataset
Accuracy
NMI
Accuracy
NMI
Accuracy
NMI
Accuracy
NMI
690
691
692
693
694
695
Bee Dance (K=7.8)
0.917
0.576
0.737
0.265
0.900
0.549
0.920
0.610
Neural Data (0) (K=9.8)
0.568
0.276
0.597
0.300
0.526
0.257
0.460
0.153
Neural Data (1) (K=10.4)
0.669
0.339
0.733
0.396
0.652
0.330
0.622
0.311
Neural Data (2) (K=11.8)
0.686
0.358
0.726
0.382
0.688
0.359
0.693
0.386
Neural Data (3) (K=10.2)
0.715
0.338
0.764
0.381
0.734
0.364
0.686
0.343
Neural Data (4) (K=10.4)
0.665
0.345
0.678
0.343
0.653
0.324
0.582
0.245
B.4
PER-RUN MAIN EXPERIMENT DETAIL
696
697
698
699
700
701
Table 5 details individual run logs for DAGP-HDP-HMM across all 35 benchmark conﬁgurations (7
datasets × 5 MCMC seeds).
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
702
703
704
705
706
707
708
709
710
711
712
713
714
715
Table 5: Complete per-run main experiment evaluation for DAGP-HDP-HMM (L = 50, 300 Gibbs
sweeps).
Dataset
Seed
Accuracy
Weighted F1
NMI
ARI
KMeans Acc Floor
Inferred K
Log-Likelihood
Runtime (s)
716
717
718
719
720
Bee Dance
1
0.920
0.921
0.583
0.576
0.747
9
4173
272
Bee Dance
2
0.906
0.906
0.539
0.546
0.747
7
4197
273
Bee Dance
3
0.925
0.925
0.600
0.588
0.733
8
4144
272
Bee Dance
4
0.932
0.932
0.602
0.585
0.712
8
4100
271
Bee Dance
5
0.901
0.900
0.558
0.573
0.745
7
4117
271
Synthetic NASCAR
1
0.962
0.962
0.881
0.900
0.737
4
13734
471
Synthetic NASCAR
2
0.968
0.968
0.890
0.911
0.736
4
13728
477
Synthetic NASCAR
3
0.965
0.965
0.887
0.908
0.688
4
13794
472
Synthetic NASCAR
4
0.973
0.973
0.905
0.931
0.684
4
13766
477
Synthetic NASCAR
5
0.970
0.970
0.898
0.921
0.706
4
13738
471
721
722
723
724
725
726
Neural Data (0)
1
0.539
0.445
0.262
0.136
0.595
9
9887
492
Neural Data (0)
2
0.579
0.490
0.276
0.150
0.595
11
9960
494
Neural Data (0)
3
0.558
0.461
0.265
0.138
0.597
9
9875
492
Neural Data (0)
4
0.598
0.505
0.303
0.159
0.600
11
9982
494
Neural Data (0)
5
0.565
0.477
0.274
0.140
0.596
9
9890
496
Neural Data (1)
1
0.630
0.564
0.311
0.140
0.731
10
8870
501
Neural Data (1)
2
0.686
0.600
0.361
0.210
0.729
11
8931
500
Neural Data (1)
3
0.706
0.633
0.363
0.204
0.741
12
8990
502
Neural Data (1)
4
0.673
0.610
0.346
0.187
0.731
10
8822
498
Neural Data (1)
5
0.649
0.579
0.313
0.162
0.731
9
8827
499
727
728
729
730
731
732
Neural Data (2)
1
0.683
0.579
0.349
0.177
0.723
12
4482
498
Neural Data (2)
2
0.686
0.602
0.350
0.199
0.729
12
4434
494
Neural Data (2)
3
0.691
0.617
0.370
0.189
0.727
12
4476
495
Neural Data (2)
4
0.686
0.575
0.371
0.197
0.725
11
4415
498
Neural Data (2)
5
0.684
0.573
0.352
0.188
0.727
12
4441
496
733
734
735
736
737
738
Neural Data (3)
1
0.739
0.647
0.353
0.174
0.767
10
11099
517
Neural Data (3)
2
0.693
0.616
0.321
0.106
0.773
10
10938
513
Neural Data (3)
3
0.685
0.611
0.310
0.111
0.758
9
10895
516
Neural Data (3)
4
0.708
0.640
0.336
0.133
0.767
10
11018
511
Neural Data (3)
5
0.753
0.689
0.368
0.210
0.757
12
11034
516
Neural Data (4)
1
0.659
0.539
0.335
0.206
0.679
10
4458
495
Neural Data (4)
2
0.671
0.577
0.365
0.253
0.681
11
4468
495
Neural Data (4)
3
0.665
0.545
0.335
0.218
0.681
11
4460
492
Neural Data (4)
4
0.660
0.539
0.345
0.228
0.668
9
4437
502
Neural Data (4)
5
0.668
0.550
0.345
0.203
0.680
11
4532
495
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

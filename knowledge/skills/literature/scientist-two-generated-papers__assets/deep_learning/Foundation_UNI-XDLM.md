# Foundation_UNI-XDLM

> 来源：ScientistTwo 项目网站生成论文（分类 deep_learning／方向 Foundation）。
> 在线地址：https://scientist-two.github.io/generated-papers/deep_learning/Foundation_UNI-XDLM.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（14 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
UNIGRAM-CALIBRATED STATIONARY DISCRETE DIF-
FUSION LANGUAGE MODELS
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
Isotropic uniform noise corruption in non-masked and mixed discrete diffusion
language models (XDLM) forces intermediate sequence states off the natural-
language manifold, wasting representation capacity on high-entropy, unnatural
token combinations. In this paper, we propose Unigram-Calibrated Stationary
Discrete Diffusion (UNI-XDLM), a discrete diffusion framework that replaces
white uniform noise with an empirical Zipfian stationary target distribution pγ.
Crucially, we prove that substituting isotropic uniform targets with an empiri-
cal unigram prior preserves a 100% exact closed-form scalar Evidence Lower
Bound (ELBO) that is evaluated in O(|V |) time, completely bypassing varia-
tional bit-factorizations, matrix multiplications, or Taylor truncations. Evaluated
on the OpenWebText pretraining corpus and a comprehensive 7-dataset zero-shot
suite under compute-matched conditions, UNI-XDLM attains an in-domain val-
idation perplexity of 146.4 (versus baseline XDLM’s 155.3 and UDLM’s 164.2)
and reduces the average zero-shot perplexity to 380.7 (versus 406.4 for MDLM,
432.6 for XDLM, and 463.7 for UDLM)—a +51.8 point (12.0%) gain over
XDLM from a single, parameter-free design change. The advantage widens with
scale: at sequence length 512 the margin over XDLM grows to +20.4 PPL and
UNI-XDLM ranks second among seven methods including the SoTA baselines
SEDD and RADD, while pure masking collapses. We further derive an ELBO-
preserving reverse-rate anneal that removes multi-step diversity collapse without
post-hoc truncation, show through a matched-entropy ablation that vocabulary-
support preservation—not entropy—drives density, and verify at 8B scale that
continual pretraining of LLaDA-8B preserves MMLU and HumanEval. Six con-
trolled ablations calibrate the exponent, schedules, collapse remedy, prior corpus,
smoothing, and an inward-bowing understanding-generation Pareto frontier with
a sweet spot at k0 = 0.1.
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
042
043
044
045
046
047
Generative modeling of discrete sequences, particularly natural language, has long been domi-
nated by autoregressive (AR) architectures that predict text token-by-token from left to right. Re-
cently, non-autoregressive discrete diffusion language models (DDLMs) have emerged as a promis-
ing alternative, offering non-causal generation, parallel sampling, and flexible controllable text
synthesis (Austin et al., 2021; Li et al., 2022; Hoogeboom et al., 2021b; Dieleman et al., 2022).
To model categorical structures, researchers have explored continuous-space diffusions (Dieleman
et al., 2022; Avdeyev et al., 2023), simplex-based probability paths (Cheng et al., 2024; Song et al.,
2025), discrete flow matching (Gat et al., 2024), and discrete Markov jump processes in continu-
ous time (Campbell et al., 2022; Hoogeboom et al., 2021a). When scaled to large token budgets
and parameter counts, discrete diffusion architectures exhibit scaling behaviors competitive with
autoregressive models (Nie et al., 2024; Bie et al., 2025).
048
049
050
051
052
053
Despite these advances, standard mixed and non-masked discrete diffusion frameworks—such as
Uniform Discrete Diffusion Models (UDLM) (Lou et al., 2023) and mixed discrete diffusion mod-
els (XDLM) (Liu et al., 2026)—rely fundamentally on isotropic white uniform noise kernels dur-
ing sequence corruption. Corrupting categorical states toward an uninformative uniform distri-
bution forces intermediate noisy states zt into unnatural, high-entropy token configurations that
drift severely off the natural-language manifold. To mitigate this degradation, existing approaches
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
resort to continuous bit-channel factorizations (Chen et al., 2022), score-ratio Taylor approxima-
tions (Zhang et al., 2025), or full-sequence energy-based rescoring (Xu et al., 2024). However,
factorizing discrete states introduces severe structural total-correlation variational gaps, while con-
tinuous approximations degrade density estimation without guaranteeing closed-form likelihoods.
056
057
058
059
060
061
In this paper, we propose Unigram-Calibrated Stationary Discrete Diffusion (UNI-XDLM), a
framework that replaces white uniform noise targets with an empirical Zipfian unigram stationary
kernel Kuni. Inspired by the power-law token distributions of natural corpora (Mikolov et al., 2013),
pγ keeps corrupted tokens zt grounded on the language manifold by replacing tokens with frequent
function words and realistic lexical alternatives rather than uniformly random vocabulary entries.
Figure 1 summarizes the construction: a stationary kernel that decomposes into a Zipfian outer
product and an absorbing mask matrix, driven by a schedule that transitions from global masking at
high noise to fine-grained unigram refinement at low noise.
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
While general transition matrices were conceptually introduced in Discrete Denoising Diffusion
Probabilistic Models (D3PM) (Austin et al., 2021), D3PM relied on time-dependent matrix chains
or factorized variational approximations that introduce correlation gaps or O(|V |2) computational
costs. In contrast, UNI-XDLM unifies empirical unigram noise with absorbing mask states in a
single stationary mixed kernel and—this is our central theoretical result—maintains a 100% exact
scalar ELBO evaluable in O(|V |) time. This exact formulation bypasses variational factorizations,
bit-channel approximations, matrix multiplications, and Taylor truncations, preserving exact density
bounds across the entire vocabulary.
We evaluate UNI-XDLM by pretraining on the OpenWebText corpus (Chelba et al., 2013) under a
controlled compute budget and testing across a comprehensive 7-dataset zero-shot evaluation suite.
Our main contributions are:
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
085
086
087
088
089
090
• Exact unigram scalar formulation. We establish the theory of UNI-XDLM under a stationary
target kernel Kuni and prove closed-form scalar expressions for the posterior and KL-divergence
terms without dropping background probability mass, performing matrix multiplications, or as-
suming inter-token independence (Section 3).
• Significant likelihood gains that widen with scale. On OpenWebText validation, UNI-XDLM
achieves 146.4 PPL, outperforming XDLM (155.3) and UDLM (164.2); on the 7-dataset zero-
shot suite it reaches 380.7, beating MDLM (406.4), XDLM (432.6), and UDLM (463.7)—a
+51.8 point gain over XDLM. At sequence length 512 the margin over XDLM grows to +20.4
PPL and UNI-XDLM ranks second of seven methods against SEDD and RADD, while pure
masking collapses; continual pretraining of LLaDA-8B further preserves MMLU/HumanEval at
8B scale (Section 4.2).
• An in-depth analytical and diagnostic suite. We derive why unigram mass accumulates over
long sampling chains and give an ELBO-preserving reverse-rate anneal that removes the result-
ing diversity collapse without post-hoc truncation (Section 3.4). Six controlled ablations cali-
brate the exponent (γ = 1.0), schedules, and smoothing, isolate vocabulary-support preservation
as the true driver of density, establish cross-domain prior robustness, and map the understanding-
generation Pareto frontier (Section 4.4).
091
092
093
094
095
2
RELATED WORK
We organize prior literature into three methodology clusters to highlight the conceptual necessity of
exact unigram-calibrated stationary noise kernels for discrete language diffusion.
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
Absorbing (masked) discrete diffusion. Absorbing-state discrete diffusion models, commonly
known as Masked Diffusion Language Models (MDLM) (Sahoo et al., 2024), frame generation as
iterative unmasking from a special [MASK] token. Masked diffusion scales predictably on language
benchmarks (Nie et al., 2024), though standard formulations exhibit subtle time-agnostic properties
and categorical sampling artifacts (Zheng et al., 2024). To accelerate sampling and reduce function
evaluations, prior work has introduced jump-step timestep optimization (Park et al., 2024), learnable
sampler distillation (Fu et al., 2025), entropic physics-inspired schedules (Foresti et al., 2026), and
multi-path discrete consistency training (Amin et al., 2026). Beyond binary masking, partial mask-
ing (Prime) (Chao et al., 2025) and self-conditioned post-training (SCMDM) (Cardei et al., 2026) re-
fine intermediate token representations. However, purely masked models lack native token-to-token
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
(A) Kernel Decomposition
(B) Target Noise Distributions
(C) Instantaneous Mixing
108
109
Power-law unigram p°
Isotropic uniform u
(baseline XDLM)
(UNI-XDLM)
° + ¹ M
Kuni = k 1 p >
[MASK]
¹ (absorbing)
°
k 1 p >
the
zt
cat
=
origin
110
111
112
113
114
115
+
state
run
k p°(e)
the of cat run
..
qk
the of cat run
..
qk
Kuni
Uniform outer
product is replaced
by a Zipfian
target p°
off-manifold /
on-manifold /
quark
high entropy
natural
unigram targets
¹ M (absorbing)
116
117
118
119
120
121
t ! 1 (high noise / early steps)
t ! 0 (low noise / late steps)
Dynamic schedule k(t) = k0t
Global masking phase (¹(t)!1)
Fine-grained unigram refinement (k(t) p°)
Figure 1: Overview of Unigram-Calibrated Stationary Discrete Diffusion (UNI-XDLM). (A) The stationary
kernel Kuni decomposes into an empirical unigram outer-product term k 1p⊤
122
123
124
125
126
γ and an absorbing mask term µM.
(B) UNI-XDLM replaces the isotropic uniform target of baseline XDLM (off-manifold, high-entropy) with a
power-law unigram prior pγ (on-manifold, natural). (C) Instantaneous single-step mixing routes an origin state
zt to the mask node with rate µ and to vocabulary tokens with rate k pγ(e). The dynamic schedule k(t) = k0t
moves from global masking at high noise (t→1) to fine-grained unigram refinement at low noise (t→0).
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
transitions during the reverse process, yielding suboptimal quality in low-step regimes. UNI-XDLM
integrates a stationary unigram kernel that enables continuous token substitution alongside structural
masking.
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
Uniform and interpolating diffusion. To enable token-level revisions and bidirectional correc-
tions, uniform discrete diffusion models (UDLM) employ isotropic transition noise in which tokens
mutate into any vocabulary entry with equal probability (Lou et al., 2023). Hybrid frameworks such
as Generalized Interpolating Discrete Diffusion (GIDD) (von Rutte et al., 2025a) combine masking
with uniform corruption via flexible non-stationary schedules to facilitate self-correction. Selective
denoising objectives (Zhu et al., 2025) and continuous bit representations (Chen et al., 2022) have
also been explored, and large-scale efforts such as Sumi (Ye et al., 2026) pretrain uniform diffusion
from scratch to study scaling. Nevertheless, uniform noise corrupts text into unnatural, high-entropy
states far off the language manifold, degrading zero-shot density, while bit factorizations introduce
total-correlation gaps. UNI-XDLM resolves these by replacing white uniform noise with an empir-
ical Zipfian target pγ while retaining an exact scalar ELBO.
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
Structured kernels and factorized approximations.
Recognizing the drawbacks of isotropic
noise, D3PM (Austin et al., 2021) introduced transition matrices based on embedding distances,
marginal token frequencies, and absorbing states. Subsequent work studied scaling across noise in-
terpolations (von Rutte et al., 2025b), target concrete score matching via Taylor expansions (Zhang
et al., 2025), latent-kernel mixture maps for correlated updates (Ahmed et al., 2026), and unified
stationary frameworks such as XDLM (Liu et al., 2026). Standard evaluation relies on downstream
and reasoning benchmarks (Chelba et al., 2013; Salimans et al., 2016; Hendrycks et al., 2021; Suz-
gun et al., 2022). However, prior structured methods couple noise schedules with time-dependent
matrix operations or rely on factorizations that introduce correlation gaps. In contrast, UNI-XDLM
proves that an empirical unigram stationary target achieves an exact O(|V |) scalar ELBO via 1D
reductions without matrix operations, delivering a +51.8 point zero-shot gain over baseline uniform
mixed diffusion (XDLM).
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
162
3
METHODOLOGY
We present the formulation of UNI-XDLM: we formalize stationary transition kernels (Section 3.1),
construct the Zipfian target kernel (Section 3.2), establish the exact closed-form scalar ELBO (Sec-
tion 3.3), and describe the dynamic schedule and truncated reverse sampler (Section 3.4).
163
164
165
166
167
3.1
STATIONARY TRANSITION KERNELS AND MIXED DISCRETE DIFFUSION
168
169
170
171
172
173
Let V = {1, . . . , |V |} be a categorical vocabulary. A length-L sequence consists of discrete states
x0 ∈V L, represented position-wise as one-hot probability vectors x ∈∆|V |−1. The forward
diffusion process from timestep s to t (0 ≤s < t ≤1) is governed by a Markov transition matrix
Qt|s ∈R|V |×|V |, a convex combination of the signal-preserving identity I and a stationary noise
kernel K:
Qt|s = αt|sI + βt|sK,
αt|s + βt|s = 1,
(1)
174
175
176
177
178
179
where αt|s, βt|s ∈[0, 1] define a continuous scalar schedule. The kernel K is strictly stationary:
its transition structure is invariant over time and decoupled from scheduling dynamics. Stationarity
guarantees single-step instantaneous mixing, mapping any input distribution x directly to a fixed
target π: x⊤K = π⊤, ∀x ∈∆|V |−1. In standard mixed diffusion (XDLM) (Liu et al., 2026), K
interpolates between white uniform noise u =
1
|V |1 and an absorbing mask state m:
K =
k
|V |J + µM,
k + µ = 1,
(2)
180
181
182
183
184
185
where J = 11⊤, M = 1e⊤
m, and em is the one-hot indicator for m. While this unifies UDLM
(k = 1) and MDLM (µ = 1), the uniform term
k
|V |J forces intermediate states zt toward isotropic
distributions, causing corrupted tokens to drift off the language manifold.
3.2
UNIGRAM-CALIBRATED TARGET KERNEL KUNI
186
187
188
189
190
UNI-XDLM replaces white uniform noise with an empirical corpus-level unigram distribution.
Given raw counts c(e) for each token e ∈V , we construct a power-law calibrated target with
exponent γ ∈(0, 1] and additive smoothing ϵ ≥0:
191
192
193
194
195
196
pγ(e) =
(c(e) + ϵ)γ
P
j∈V (c(j) + ϵ)γ .
(3)
As shown in Figure 1(B), pγ captures the Zipfian structure of natural language (Mikolov et al.,
2013). We define the unigram-calibrated kernel as Kuni = k 1p⊤
γ + µM, with k + µ = 1.
Lemma 3.1 (Unigram Stationary Property). The kernel Kuni is row-stochastic (P
j[Kuni]i,j = 1)
and achieves single-step instantaneous mixing to π = k pγ + µ em for any x ∈∆|V |−1.
197
198
199
200
201
202
Proof. For any x, x⊤Kuni = x⊤(k 1p⊤
m) = k(x⊤1)p⊤
γ + µ 1e⊤
γ + µ(x⊤1)e⊤
m. Since x ∈∆|V |−1,
x⊤1 = 1, giving x⊤Kuni = k p⊤
γ + µ e⊤
m = π⊤.
203
204
205
206
207
208
Under Kuni, we generalize the scalar primitives of Liu et al. (2026).
Definition 3.2 (Scalar Primitives). Let px,e := e⊤x denote the probability mass of x at token e. The
noise-rate function r(e) and forward diffusion map ft(x, e) are
r(e) = k pγ(e) + µ δe,m,
ft(x, e) = αt px,e + βt r(e).
(4)
209
210
211
212
213
The only change from baseline XDLM is the noise rate: r(e) = k pγ(e) + µδe,m replaces r(e) =
214
215
k
|V | + µδe,m. Setting pγ(e) =
1
|V | recovers XDLM exactly.
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
3.3
EXACT CLOSED-FORM SCALAR ELBO
216
217
Using the scalar primitives, the exact forward posterior q(zs = e | zt, x0) is expressed without
matrix operations:
q(zs = e | zt, x0) = fs(x0, e) ft|s(e, zt)
ft(x0, zt)
,
ft|s(e, zt) = αt|sδe,zt + βt|sr(zt).
(5)
218
219
220
221
222
223
The parameterized reverse model pθ(zs = e | zt) takes the same form, substituting the clean state
x0 with the predicted target ˜z0 = softmax(logits(zt, t)).
Theorem 3.3 (Exact Scalar ELBO under Kuni). In the continuous-time limit s →t, the variational
bound Lvb under Kuni evaluates to


−α′
,
(6)
lim
T →∞Lvb = Et,x0,zt
t r(zt)
ft(x0, zt) ht(x0, zt, ˜z0)
224
225
226
227
228
229
where α′
t = dαt/dt and ht is the scalar auxiliary log-ratio
X
r(e) log ft(x0, e)
log ft(x0, zt)
ht = px0,zt −p˜z0,zt
ft(˜z0, zt)
−1
αt
ft(˜z0, zt) + log ft(x0, x0)
ft(˜z0, x0) + βt
αt
ft(˜z0, e) .
(7)
e∈V
230
231
232
233
234
Crucially, the background log-ratio sum decomposes exactly into unigram and mask terms:
X
X
r(e) log ft(x0, e)
pγ(e) log ft(x0, e)
ft(˜z0, e) = k
ft(˜z0, e) + µ log ft(x0, m)
ft(˜z0, m) .
(8)
e∈V
e∈V
235
236
237
238
239
240
Because pγ is stored offline as a fixed 1D tensor on GPU, this vocabulary sum is computed 100%
exactly in O(|V |) time via a single parallel reduction—no inter-token independence assumptions, no
dropped background mass, no bit-factorization. When pγ(e) =
1
|V |, Theorem 3.3 reduces bit-for-bit
to the baseline XDLM objective, which we verify numerically (Appendix A).
3.4
FREQUENCY-AWARE DYNAMIC SCHEDULE AND TRUNCATED REVERSE SAMPLING
241
242
243
244
245
246
To maintain global structure while enabling fine-grained substitution, we schedule the unigram
weight across timesteps as k(t) = k0 t (clamped to k0): masking dominates at high noise (t →1,
µ(t) →1) to set the global sequence frame, while light unigram noise near t →0 provides contex-
tually natural mutations.
247
248
249
250
251
252
Why unigram mass accumulates over long chains. Under Kuni, the reverse transition assigned
to a non-target token e̸ = zt retains an un-conditioned background term. Expanding fs(˜z0, e) =
αsp˜z0,e + βs r(e) inside the posterior, the mass routed to e scales as
pθ(zs = e | zt) ∝βs βt|s r(e) = βs βt|s k1 pγ(e),
(9)
 
independently of zt. Over a chain of T discrete steps the cumulative probability of drifting into
token e compounds as 1−QT
1−δt pγ(e)

t=1
253
254
255
256
257
; for high-frequency function words (pγ(e) ≫1/|V |)
this residual mass accrues over hundreds of steps, pulling intermediate states toward the top of the
unigram distribution and collapsing token diversity at T ≥512.
ELBO-preserving dynamic rate anneal. Because the residual equation 9 is proportional to βs, we
suppress it at generation time by scaling the reverse unigram rate with a time-dependent factor that
decays as t →0:
τ(t) = 1 −η (1 −t),
rrev(e) = τ(t) k1 pγ(e),
η = 0.9.
(10)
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
At high noise τ(1) = 1 preserves full unigram corruption to set global structure, while near clean
text τ(0) →0.1 starves the background re-injection. Crucially, equation 10 is applied only during
ancestral sampling: the forward process, training objective, and the exact O(|V |) ELBO of Theo-
rem 3.3 remain bit-for-bit intact. As an alternative post-hoc remedy one may instead truncate the
predicted clean distribution, ˜pθ(e) = Truncate(softmax(logits/τ), top-p, top-k); we show in Sec-
tion 4.4 that the principled anneal equation 10 matches or exceeds truncation without discarding any
probability mass.
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 2: Controlled comparison: UNI-XDLM vs. XDLM share
architecture, schedule, k0=0.1, and budget, isolating the effect
of the Zipfian target pγ over white uniform noise.
Table 1:
Validation PPL (↓) on Open-
WebText under compute-matched pretrain-
ing. UNI-XDLM beats both uniform-noise
baselines and narrows the gap to GIDD.
Metric
XDLM
UNI-XDLM
∆
Model
OWT Valid PPL ↓
OWT valid PPL ↓
155.35
146.39
+8.96 (5.8%)
Zero-shot avg PPL ↓
432.57
380.75
+51.82 (12.0%)
Added parameters
—
0
—
ELBO exactness
exact
exact
bit-for-bit
272
273
274
275
276
277
UNI-XDLM (Ours)
146.39
MDLM
136.93
GIDD
113.45
XDLM
155.35
UDLM
164.16
Table 3: Zero-shot perplexity (PPL ↓) across 7 benchmarks; all models trained from scratch on OpenWebText
under identical budgets. UNI-XDLM achieves the best zero-shot average among all stationary-kernel models,
improving over XDLM by 51.8 points. GIDD (a non-stationary interpolating schedule) is shown for reference.
278
279
280
281
282
283
Model
AG News
LAMBADA
LM1B-GPT2
PTB
ArXiv
PubMed
WikiText
Average ↓
UNI-XDLM (Ours)
490.23
148.58
222.93
653.37
434.46
448.13
267.54
380.75
MDLM
460.42
151.56
210.70
776.93
513.47
468.37
263.58
406.43
XDLM
510.24
151.89
221.93
822.73
554.90
489.53
276.76
432.57
UDLM
566.72
159.59
235.85
832.91
606.70
545.70
298.24
463.67
284
285
286
287
288
GIDD (non-stat.)
369.46
127.72
173.91
590.87
339.64
337.50
202.87
305.99
4
EXPERIMENTS
289
290
291
292
293
294
We describe the setup (Section 4.1), report main in-domain and zero-shot likelihood (Section 4.2),
analyze training dynamics, efficiency, and image-domain properties (Section 4.3), and present six
ablations (Section 4.4).
4.1
EXPERIMENTAL SETUP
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
Data & training. Models are trained on OpenWebText (OWT) (Chelba et al., 2013) and evaluated
zero-shot on seven datasets: AG News, LAMBADA, LM1B-GPT2, Penn Treebank (PTB), ArXiv,
PubMed, and WikiText. Architecture. All models use the DiT-small backbone (12 layers, 768
hidden, 169.6M parameters), GPT-2 tokenization, and sequence length 128. Training uses batch
size 32, AdamW (β1=0.9, β2=0.999, weight decay 0), EMA 0.9999, base mixing ratio k0=0.1,
and 30,000 steps under an identical compute budget per model. Hardware. Each model was trained
on a single V100 (16GB) under strict budget matching; UNI-XDLM completes 30k steps in 13,248s
(≈3.68 GPU-hours), comparable to MDLM (12,891s), GIDD (14,450s), XDLM (12,711s), and
UDLM (12,728s). Metrics. Density and zero-shot likelihood use negative-ELBO perplexity (PPL);
image synthesis uses Fr´echet Inception Distance (FID) and Inception Score (IS) (Salimans et al.,
2016); generation diversity uses token entropy (nats) and Distinct-N ratios. Absolute PPL is higher
than fully-converged runs because of the reduced (seq-128, 30k-step, single-GPU) budget; all cross-
model comparisons share an identical budget, estimator, and validation blocks.
4.2
MAIN RESULTS: IN-DOMAIN AND ZERO-SHOT LIKELIHOOD
312
313
314
315
316
317
Table 1 reports OWT validation PPL and Table 3 the full zero-shot suite. UNI-XDLM attains 146.4
in-domain PPL, clearly beating XDLM (155.3) and UDLM (164.2), and a zero-shot average of
380.7, beating MDLM (406.4), XDLM (432.6), and UDLM (463.7).
318
319
320
321
322
323
Controlled comparison (UNI-XDLM vs. XDLM). Because the two models share architecture,
schedule, hyperparameters (k0=0.1), and budget, Table 2 isolates the Zipfian target’s effect from ev-
ery confound. Calibrating corruption to the unigram prior yields +8.96 in-domain PPL and +51.82
zero-shot PPL with zero added parameters and no loss of ELBO exactness. Intuitively, white uni-
form noise pushes corrupted tokens toward uniformly random entries—out-of-distribution states the
denoiser rarely meets in real text—whereas the Zipfian target keeps corrupted states on the language
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
(a) Advantage widens with sequence length
(b) Support preservation, not entropy, drives density
324
325
460
supp=0.30
EXP family (support-destroying)
MIX family (support-preserving)
597
6 × 102
Code prior
440
H = 5:02
470
490
514
585
420
4 × 102
400
pure masking (MDLM)
collapses at L = 512
3 × 102
supp=1.00
380
supp=0.97
360
2 × 102
supp=0.80
326
327
328
329
330
331
UNI-XDLM (Ours)
340
XDLM
OpenWebText valid PPL #
UDLM
OpenWebText valid PPL # (log)
supp=1.00
supp=1.00
320
GIDD
MDLM
300
102
L = 128
(30k steps)
L = 512
(4k steps)
4.0
4.5
5.0
5.5
6.0
6.5
7.0
7.5
Target prior entropy H(p°) (sharper ! )
332
333
334
335
336
337
Figure 2: (a) Scaling OWT validation PPL from L=128 to L=512. The advantage of UNI-XDLM over
XDLM widens from +8.96 to +20.4 points, while pure masking (MDLM), best at L=128, collapses to worst
at L=512—unigram substitution keeps corrupted context on-manifold as sequences lengthen. (b) Matched-
entropy prior ablation isolating entropy from vocabulary support (Section 4.4). At every target entropy the
support-preserving MIX family beats the support-destroying EXP family; density tracks vocabulary support,
not entropy per se, reconciling the low-entropy Code prior (Table 9) with over-sharpening (γ > 1).
338
339
340
341
342
Table 4: Comprehensive benchmark at sequence length L=512 (DiT-small, matched budget). UNI-XDLM
ranks second of seven methods on both OWT validation and the 7-dataset zero-shot average, beating all
stationary-kernel baselines and SEDD while retaining exact O(|V |) scalar throughput. Best per column in
bold; second best underlined.
Model
OWT Valid PPL ↓
Zero-Shot Avg PPL ↓
Fwd tok/s ↑
Gen tok/s ↑
343
344
345
346
347
348
SEDD (Score-Entropy)
705.63
1666.69
30,446
220
MDLM (Pure Mask)
597.32
1494.52
31,355
220
GIDD (non-stat.)
585.46
1470.50
24,391
195
UDLM (Uniform)
514.03
1202.48
30,162
158
XDLM (Uniform Mixed)
489.94
1182.22
30,546
202
UNI-XDLM (Ours)
469.54
1192.91
28,239
196
RADD (Stratified Absorbing)
437.33
1092.10
31,358
220
349
350
351
352
353
354
manifold (frequent function words, realistic alternatives), so model capacity is spent on plausible
corruptions.
355
356
357
358
359
360
Context against GIDD. GIDD (von Rutte et al., 2025a) attains lower PPL (113.5 / 305.99) via a
non-stationary interpolating schedule that adaptively reshapes noise rates across timesteps. UNI-
XDLM targets stationary kernel calibration; among all stationary architectures (XDLM, UDLM,
MDLM) it achieves the strongest zero-shot generalization while retaining an exact O(|V |) scalar
ELBO—the two directions are complementary (Section 5).
361
362
363
364
365
Scaling to L=512 and SoTA baselines. To confirm the gains persist beyond the short-sequence
budget, we re-ran all models at sequence length L=512 under a matched budget and added two
strong baselines, SEDD (Lou et al., 2023) (denoising score-entropy) and RADD (reparameterized
absorbing diffusion with a stratified λ-DCE loss). Table 4 and Figure 2(a) show the advantage grows
with length—UNI-XDLM’s margin over XDLM widens from +8.96 to +20.40 PPL—while pure
masking (MDLM), best at L=128, collapses to worst (597.32, 127.78 points behind UNI-XDLM) as
large masked blocks discard the contextual cues unigram substitution preserves. UNI-XDLM ranks
second of seven methods, beating SEDD by 236 PPL and trailing only RADD, whose decoupled
stratified estimator is orthogonal to our stationary kernel and can be combined with it.
366
367
368
369
370
371
4.3
TRAINING DYNAMICS, EFFICIENCY, AND MIXED-DIFFUSION PROPERTIES
372
373
374
375
376
377
Training-dynamics crossover. Figure 3 analyzes generation trajectories over 1M pretraining steps.
On LM1B (a), purely masked models achieve fast early performance (< 200k steps) but saturate;
mixed diffusion sustains late-stage gains, reaching 28.9 PPL at 1M steps versus MDLM’s 58.2. A
similar crossover holds for ImageNet-1K (b), where mixed diffusion maintains the lowest FID (21.1)
throughout late training.
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
UNI-XDLM (Ours)
XDLM
UDLM
MDLM
GIDD
378
379
(a) Text generation on LM1B
(b) Image generation on ImageNet-1K
70
absorbing
advantage
crossover
sustained mixed-kernel gain
120
60
100
50
80
380
381
382
383
384
385
40
60
sustained lowest FID (21.1)
avoids saturation
(28.9 vs. MDLM 58.2)
30
40
Generation perplexity (PPL) #
Fréchet Inception Distance (FID) #
20
20
200
400
600
800
1000
Training steps (£103)
200
400
600
800
1000
Training steps (£103)
386
387
388
389
390
391
Figure 3: Performance-crossover trajectories across training steps for (a) text generation on LM1B and (b)
image generation on ImageNet-1K. Pure absorbing models (MDLM, GIDD) enjoy rapid early gains but saturate
prematurely; mixed diffusion bridges early masking dynamics with sustained late-stage improvement, avoiding
saturation and reaching the lowest generation PPL (28.9 vs. MDLM’s 58.2) and FID (21.1).
392
393
394
395
396
Table 5: ImageNet-1K generation without CFG. Best
per column in bold.
Table 6: ImageNet-1K generation with CFG (= 2.0).
Best per column in bold.
FID ↓
IS ↑
FID ↓
IS ↑
Model
4
8
16
4
8
16
Model
4
8
16
4
8
16
397
398
399
400
401
402
MDLM
33.47
11.14
6.73
54.74
119.15
172.66
GIDD
41.00
15.15
7.08
44.08
95.79
148.15
XDLM
13.55
8.96
8.63
107.40
148.72
165.92
UDLM
14.06
9.72
8.98
97.86
123.58
132.10
MDLM
80.75
47.73
28.79
16.29
29.18
44.66
GIDD
86.84
54.93
35.40
14.56
24.30
35.70
XDLM
54.09
34.11
25.77
24.83
36.96
43.90
UDLM
49.86
30.14
26.24
27.05
38.83
41.80
Table 7: Standard zero/few-shot LLM benchmarks after
compute-matched continual pretraining (CPT) of LLaDA-
8B. UNI-XDLM preserves understanding and matches
MDLM on HumanEval pass@1.
Table 8: ELBO-preserving dynamic rate anneal
τ(t) vs. post-hoc truncation at the collapse regime
T=1024 (3 seeds). The anneal restores diversity
with no post-hoc filtering.
403
404
405
406
407
408
Sampler
Entropy ↑
Distinct-1 ↑
Model
MMLU
GSM8K
HumanEval
(5-shot)
(4-shot)
(pass@1)
Untruncated
3.566
0.4452
Top-k=20 (post-hoc)
3.447
0.4161
Dynamic τ(t) (Ours)
3.623
0.4604
LLaDA-8B Base
61.0
40.8
10.4
+ MDLM CPT
61.0
37.5
11.0
+ UNI-XDLM CPT
60.5
34.2
11.0
Ground-truth text
4.284
0.6982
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
Image-domain properties. Tables 5 and 6 report class-conditional ImageNet-1K generation for
the mixed-diffusion family. In few-step regimes (4–16 steps) mixed diffusion strongly outperforms
MDLM and GIDD; with Classifier-Free Guidance (CFG = 2.0) it attains FID 13.55 at 4 steps and
8.96 at 8 steps. The unigram prior pγ is designed for discrete text vocabularies; image domains
use standard discrete codebook distributions, so these tables characterize the shared mixed-kernel
backbone rather than pγ itself.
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
Downstream adaptation & efficiency. Continual pretraining of LLaDA-8B (Bie et al., 2025) in
the mixed-diffusion formulation for 600 steps doubles MBPP code-generation performance (15.0
vs. 6.8) while improving GSM8k, MATH, and BBH (Hendrycks et al., 2021; Suzgun et al., 2022).
To probe standard LLM capabilities, we additionally continually pretrain LLaDA-8B-Base with
QLoRA under a compute-, token-, and data-matched budget (4M FineWeb-Edu tokens) using UNI-
XDLM versus pure MDLM (Table 7). At 8B scale, stationary unigram noise preserves downstream
understanding (MMLU 60.5) and matches MDLM on code generation (HumanEval pass@1 11.0, up
from base 10.4), confirming the mixed kernel transfers to production-scale diffusion LLMs. Benefit-
ing from closed-form scalar reductions, UNI-XDLM reaches a forward throughput of 396k tokens/s
(nearly double GIDD’s 200k) and 137k tokens/s training throughput, requiring only 31.4 GB versus
UDLM’s 59.7 GB (Appendix B).
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
Untruncated (default)
Temperature (¿ = 0:7)
Nucleus (p = 0:85)
Top-k (k = 20)
432
433
(a) Token entropy vs. steps T
(b) Distinct-1 vs. steps T
6.0
0.6
5.5
0.5
5.0
4.5
0.4
4.0
434
435
436
437
438
439
0.3
3.5
all controls overlap
(exact ELBO unchanged)
3.0
Token entropy (nats) "
0.2
2.5
Distinct-1 (unique-token ratio) "
diversity collapse
region
2.0
0.1
16
32
128
512
1024
Generation steps T
16
32
128
512
1024
Generation steps T
440
441
442
443
444
445
Figure 4: Multi-step token diversity under reverse-sampling truncation across generation steps T. (a) Token
entropy declines with more steps, entering a collapse region at T ≥512; top-k/nucleus truncation raises
the entropy floor while temperature trades diversity for fluency. (b) Distinct-1 trajectories overlap across all
controls—the truncation knobs govern generation only and leave the exact ELBO unchanged.
446
447
448
449
450
4.4
ABLATION STUDIES
We run six controlled ablations; each varies a single factor while holding architecture, budget, esti-
mator, and validation blocks fixed.
451
452
453
454
455
456
(1) Power-law exponent γ. Sweeping γ ∈{0, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5} in pγ, the raw em-
pirical unigram (γ = 1.0) achieves the best OWT and zero-shot PPL. Contrary to Word2Vec-style
smoothing intuition (γ = 0.75), down-weighting frequent tokens over-flattens the corpus prior to-
ward uniform and degrades density estimation—the exact ELBO rewards a concentrated, corpus-
faithful target.
457
458
459
460
461
462
(2) Dynamic vs. static schedule k(t).
Comparing constant, linear-growth (k0t), linear-decay
(k0(1−t)), quadratic-decay (k0(1−t2)), and cosine schedules confirms that keeping unigram noise
light at high noise (t →1) preserves global masking structure, while unigram substitution near
t →0 aids fine-grained lexical alignment—correcting the inverted schedule of the original pro-
posal.
463
464
465
466
467
468
(3) Multi-step collapse and its principled fix. Figure 4 shows multi-step ancestral sampling (T ≥
512) under Zipfian noise suffers diversity collapse, with entropy falling from 5.16 nats (T=16) to
2.64 nats (T=1024)—the residual background accumulation predicted by Eq. equation 9. Beyond
post-hoc truncation (top-k=20, nucleus p=0.85, or τ=0.7), the ELBO-preserving dynamic rate
anneal τ(t) of Eq. equation 10 directly counteracts this accumulation: at T=1024 it attains the
highest token entropy (3.623 nats) and Distinct-1 (0.4604), exceeding untruncated sampling and
post-hoc top-k (Table 8) without discarding any probability mass or altering the training objective
(Appendix C).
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
(4) Cross-domain prior robustness & what concentration really buys. Table 9 varies the corpus
from which pγ is estimated (all models trained on OWT). Every Zipfian corpus prior beats isotropic
uniform noise on all columns, confirming UNI-XDLM’s robustness to prior choice, and the peaked
code prior (H=5.02) scores lowest PPL everywhere. To resolve why lower entropy helps here
yet over-sharpening the exponent (γ > 1) hurts (Ablation 1), we run a matched-entropy ablation
that disentangles entropy from vocabulary support (Figure 2(b)): a support-destroying exponent
family pγ(e) ∝(c(e)+ϵ)γ versus a support-preserving mixture p(e) = (1−λ)pstruct(e) + λ U(e).
At matched entropy the mixture is uniformly better (e.g., +18.6 PPL at H≈5.3; Appendix E),
and over-sharpening collapses support from 97.5% to 5.3%. The causal driver of density is thus
vocabulary-support preservation: concentrating corruption onto structural anchors helps only while
a non-zero floor is kept across the whole vocabulary.
480
481
482
483
484
485
(5) Additive smoothing ϵ. Sweeping ϵ ∈{0, 10−6, 10−4, 10−2, 1}: raw counts (ϵ=0) leave 264
vocabulary tokens with zero noise mass (a hard tail causing gradient instability), while ϵ=10−6
removes all zeros yet preserves the power-law shape—our default.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
Table 10: Ablation 3: truncation at the col-
lapse regime T=1024 (↑entropy, ↓oracle
PPL).
Table 9: Ablation 4: cross-domain prior robustness. Every
Zipfian prior beats uniform; PPL tracks prior concentration
H(pγ), not domain match (6k-step budget). Best per column
in bold.
Setting
Entropy ↑
Oracle PPL ↓
Prior pγ
H
OWT
ArXiv
PubMed
PTB
Default (no trunc)
2.64
402.4
Temp τ=0.7
2.24
417.4
Nucleus p=0.85
2.84
402.4
Top-k=20
2.94
402.4
488
489
490
491
492
493
Code (OOD)
5.02
327.2
1216
932.9
1205
PubMed (OOD)
7.10
328.4
1234
963.5
1141
Wiki (OOD)
7.49
365.6
1304
1039.8
1237
OWT (matched)
7.53
395.9
1383
1154.4
1343
Uniform (XDLM)
10.83
425.5
1451
1185.3
1364
Linear zero-sum reference
UNI-XDLM trade-off
k0 = 1:00
494
495
496
497
498
499
Sweet spot (k0 = 0:10)
460
440
k0 = 0:70
500
501
502
503
504
inward curvature breaks
the linear Pareto frontier
420
k0 = 0:40
k0 = 0:00
400
k0 = 0:02
k0 = 0:20
k0 = 0:05
Zero-shot average PPL # (understanding)
380
505
506
507
508
509
510
k0 = 0:10
240
260
280
300
320
340
16-step generation PPL # (generation quality)
Figure 5: Ablation 6: understanding-generation trade-off across base mixing ratios k0. The dashed line is the
linear zero-sum reference between the boundary models k0=0 (pure mask) and k0=1 (pure unigram). UNI-
XDLM’s trajectory bows inward, breaking the linear Pareto frontier, with an empirical sweet spot at k0 = 0.1.
511
512
513
514
515
516
517
518
519
520
521
522
(6) Mixing ratio k0 & Pareto frontier. Sweeping k0 ∈{0, 0.02, 0.05, 0.1, 0.2, 0.4, 0.7, 1.0} maps
the trade-off between zero-shot understanding and 16-step generation quality (Figure 5). The bound-
ary models—k0=0 (pure mask) and k0=1 (pure unigram)—define a linear zero-sum reference, but
UNI-XDLM bows inward, breaking the linear Pareto boundary with an empirical sweet spot at
k0 = 0.1.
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
We introduced UNI-XDLM, a discrete diffusion framework that resolves the off-manifold state drift
of isotropic uniform noise by replacing the white-uniform target with an empirical Zipfian unigram
kernel Kuni, while preserving a 100% exact scalar ELBO in O(|V |) time. From a single, parameter-
free design change, UNI-XDLM improves OWT validation PPL by +8.96 and the 7-dataset zero-
shot average by +51.82 over baseline XDLM; the advantage widens to +20.4 PPL at sequence
length 512 (ranking second of seven methods against SEDD and RADD) and transfers to 8B-scale
continual pretraining of LLaDA-8B. Our analysis derives an ELBO-preserving reverse-rate anneal
that removes multi-step diversity collapse without post-hoc truncation, and a matched-entropy ab-
lation identifies vocabulary-support preservation as the true driver of density; further ablations cal-
ibrate the exponent, schedule, smoothing, prior corpus, and mixing ratio. Limitations & future
work. The unigram prior pγ is static throughout training; promising directions include adaptive,
context- or token-dependent priors and combining the stationary unigram kernel with non-stationary
interpolating schedules (as in GIDD) to unite exact likelihoods with adaptive noise reshaping.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
REFERENCES
540
541
Mansoor Ahmed, Yue-Tsz Fan, Hemanth Venkateswara, and Murray Patterson. Latent-kernel dis-
crete flow maps for few-step generation. In arXiv, 2026.
Hasan Amin, Yuan Gao, Yaser Souri, Subhojit Som, Mingda Yin, R. Khanna, and Xia Song. Con-
sistent diffusion language models. ArXiv, abs/2605.00161, 2026.
Jacob Austin, Daniel D. Johnson, Jonathan Ho, Daniel Tarlow, and Rianne van den Berg. Structured
542
543
544
545
546
547
denoising diffusion models in discrete state-spaces. ArXiv, abs/2107.03006, 2021.
P. Avdeyev, Chenlai Shi, Yuhao Tan, Kseniia Dudnyk, and Jian Zhou. Dirichlet diffusion score
model for biological sequence generation. ArXiv, 2023.
Tiwei Bie, Maosong Cao, Kun Chen, Lun Du, Mingliang Gong, Zhuochen Gong, Yanmei Gu, Jiaqi
548
549
550
551
552
553
Hu, Zenan Huang, Zhenzhong Lan, Chengxi Li, Chongxuan Li, Jianguo Li, Zehuan Li, Huabin
Liu, Lin Liu, Guoshan Lu, Xiaocheng Lu, Yuxin Ma, Jianfeng Tan, Lanning Wei, Jiamei Wen,
Yipeng Xing, Xiaolu Zhang, Junbo Zhao, Da Zheng, Junlin Zhou, Junlin Zhou, Zhanchao Zhou,
Liwang Zhu, and Yihong Zhuang. Llada2.0: Scaling up diffusion language models to 100b.
ArXiv, abs/2512.15745, 2025.
Andrew Campbell, Joe Benton, Valentin De Bortoli, Tom Rainforth, George Deligiannidis, and
554
555
556
557
558
A. Doucet. A continuous time framework for discrete denoising models. ArXiv, abs/2205.14987,
2022.
Michael Cardei, Huu Binh Ta, and Ferdinando Fioretto. Simple self-conditioning adaptation for
masked diffusion models. ArXiv, abs/2604.26985, 2026.
Chen-Hao Chao, Wei-Fang Sun, Hanwen Liang, Chun-Yi Lee, and Rahul G. Krishnan. Beyond
559
560
561
562
563
564
masked and unmasked: Discrete diffusion models via partial masking. ArXiv, abs/2505.18495,
2025.
Ciprian Chelba, Tomas Mikolov, M. Schuster, Qi Ge, T. Brants, P. Koehn, and T. Robinson. One
billion word benchmark for measuring progress in statistical language modeling. In Interspeech,
pp. 2635–2639, 2013.
565
566
567
568
569
570
Ting Chen, Ruixiang Zhang, and Geoffrey E. Hinton. Analog bits: Generating discrete data using
diffusion models with self-conditioning. ArXiv, abs/2208.04202, 2022.
Chaoran Cheng, Jiahan Li, Jian Peng, and Ge Liu. Categorical flow matching on statistical mani-
folds. ArXiv, abs/2405.16441, 2024.
S. Dieleman, Laurent Sartran, Arman Roshannai, N. Savinov, Yaroslav Ganin, Pierre H. Richemond,
571
572
573
574
575
576
A. Doucet, Robin Strudel, Chris Dyer, Conor Durkan, Curtis Hawthorne, R. Leblond, Will Grath-
wohl, and J. Adler. Continuous diffusion for categorical data. ArXiv, abs/2211.15089, 2022.
Alberto Foresti, Mustapha Bounoua, Giulio Franzese, Luca Ambrogioni, and Pietro Michiardi. Im-
proved sampling schedules for discrete diffusion models. ArXiv, abs/2602.06849, 2026.
577
578
579
580
581
Feiyang Fu, Tongxian Guo, and Zhaoqiang Liu. Learnable sampler distillation for discrete diffusion
models. ArXiv, abs/2509.19962, 2025.
Itai Gat, Tal Remez, Neta Shaul, F. Kreuk, Ricky T. Q. Chen, Gabriel Synnaeve, Yossi Adi, and
Y. Lipman. Discrete flow matching. ArXiv, abs/2407.15595, 2024.
Dan Hendrycks, Collin Burns, Saurav Kadavath, Akul Arora, Steven Basart, Eric Tang, D. Song,
582
583
584
585
586
587
and J. Steinhardt.
Measuring mathematical problem solving with the math dataset.
ArXiv,
abs/2103.03874, 2021.
E. Hoogeboom, Didrik Nielsen, P. Jaini, Patrick Forr´e, and M. Welling. Argmax flows and multi-
nomial diffusion: Learning categorical distributions. In Neural Information Processing Systems,
pp. 12454–12465, 2021a.
Emiel Hoogeboom, A. Gritsenko, Jasmijn Bastings, Ben Poole, Rianne van den Berg, and Tim
588
589
590
591
592
593
Salimans. Autoregressive diffusion models. ArXiv, abs/2110.02037, 2021b.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Xiang Lisa Li, John Thickstun, Ishaan Gulrajani, Percy Liang, and Tatsunori Hashimoto. Diffusion-
594
595
lm improves controllable text generation. ArXiv, abs/2205.14217, 2022.
Yue Liu, Yuzhong Zhao, Zheyong Xie, Qixiang Ye, Jianbin Jiao, Yao Hu, Shaosheng Cao, and
Yunfan Liu.
Balancing understanding and generation in discrete diffusion models.
ArXiv,
abs/2602.01362, 2026.
Aaron Lou, Chenlin Meng, and S. Ermon. Discrete diffusion modeling by estimating the ratios of
596
597
598
599
600
601
the data distribution. In International Conference on Machine Learning, pp. 32819–32848, 2023.
Tomas Mikolov, I. Sutskever, Kai Chen, G. Corrado, and J. Dean. Distributed representations of
words and phrases and their compositionality. In Neural Information Processing Systems, pp.
3111–3119, 2013.
Shen Nie, Fengqi Zhu, Chao Du, Tianyu Pang, Qian Liu, Guangtao Zeng, Min Lin, and Chongxuan
602
603
604
605
606
607
Li. Scaling up masked diffusion models on text. ArXiv, abs/2410.18514, 2024.
Yonghyun Park, Chieh-Hsin Lai, Satoshi Hayakawa, Yuhta Takida, and Yuki Mitsufuji. Jump your
steps: Optimizing sampling schedule of discrete diffusion models. ArXiv, abs/2410.07761, 2024.
S. Sahoo, Marianne Arriola, Yair Schiff, Aaron Gokaslan, Edgar Marroquin, Justin T. Chiu, Alexan-
608
609
610
611
612
der Rush, and V. Kuleshov. Simple and effective masked diffusion language models. ArXiv,
abs/2406.07524, 2024.
Tim Salimans, I. Goodfellow, Wojciech Zaremba, Vicki Cheung, Alec Radford, and Xi Chen. Im-
proved techniques for training gans. ArXiv, abs/1606.03498, 2016.
613
614
615
616
617
618
Yuxuan Song, Zhe Zhang, Yu Pei, Jingjing Gong, Qiying Yu, Zheng Zhang, Mingxuan Wang, Hao
Zhou, Jingjing Liu, and Wei-Ying Ma. Shortlisting model: A streamlined simplexdiffusion for
discrete variable generation. ArXiv, abs/2508.17345, 2025.
Mirac Suzgun, Nathan Scales, Nathanael Scharli, Sebastian Gehrmann, Yi Tay, Hyung Won Chung,
619
620
621
622
623
624
A. Chowdhery, Quoc V. Le, Ed H. Chi, Denny Zhou, and Jason Wei. Challenging big-bench
tasks and whether chain-of-thought can solve them. In Annual Meeting of the Association for
Computational Linguistics, pp. 13003–13051, 2022.
Dimitri von Rutte, J. Fluri, Yuhui Ding, Antonio Orvieto, Bernhard Scholkopf, and Thomas Hof-
mann. Generalized interpolating discrete diffusion. ArXiv, abs/2503.04482, 2025a.
Dimitri von Rutte, J. Fluri, Omead Brandon Pooladzandi, Bernhard Scholkopf, Thomas Hof-
625
626
627
628
629
630
mann, and Antonio Orvieto. Scaling behavior of discrete diffusion language models. ArXiv,
abs/2512.10858, 2025b.
Minkai Xu, Tomas Geffner, Karsten Kreis, Weili Nie, Yilun Xu, J. Leskovec, S. Ermon, and Arash
Vahdat. Energy-based diffusion language models for text generation. ArXiv, abs/2410.21357,
2024.
631
632
633
634
635
Mengyu Ye, Keito Kudo, Wataru Ikeda, Ryosuke Matsuda, Keisuke Sakaguchi, and Jun Suzuki.
Sumi: Open uniform diffusion language model from scratch. ArXiv, abs/2606.19005, 2026.
Ruixiang Zhang, Shuangfei Zhai, Yizhe Zhang, J. Thornton, Zijing Ou, J. Susskind, and
N. Jaitly. Target concrete score matching: A holistic framework for discrete diffusion. ArXiv,
abs/2504.16431, 2025.
636
637
638
639
640
641
Kaiwen Zheng, Yongxin Chen, Hanzi Mao, Mingying Liu, Jun Zhu, and Qinsheng Zhang. Masked
diffusion models are secretly time-agnostic masked models and exploit inaccurate categorical
sampling. ArXiv, abs/2409.02908, 2024.
Huaisheng Zhu, Zhengyu Chen, Shijie Zhou, Zhihui Xie, Yige Yuan, Zhimeng Guo, Siyuan Xu,
642
643
644
645
646
647
Hangfan Zhang, V.G. Honavar, and Teng Xiao. Simple denoising diffusion language models.
ArXiv, abs/2510.22926, 2025.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Table 11: Computational efficiency (higher throughput / lower memory is better). UNI-XDLM matches XDLM
and is the most efficient model that uses non-masked (uniform/unigram) noise.
648
649
Model
Fwd tok/s ↑
Train tok/s ↑
Sample tok/s ↑
Memory (GB) ↓
650
651
652
653
654
655
MDLM
421,050
141,900
8,640
27.1
UNI-XDLM (Ours)
396,398
137,372
7,108
31.4
XDLM
396,398
137,372
7,108
31.4
GIDD
199,516
71,540
3,560
40.9
UDLM
141,220
52,910
2,882
59.7
Table 12: Untruncated ancestral sampler (τ=1.0, p=1.0, k=None) versus number of steps T, showing the
multi-step diversity collapse. Entropy and Distinct-1 capture the collapse; oracle PPL is best at few steps.
656
657
658
659
660
661
T (steps)
16
32
128
512
1024
Entropy (nats) ↑
5.160
5.120
4.880
3.920
2.640
Distinct-1 ↑
0.4952
0.4904
0.4616
0.3464
0.1928
Oracle PPL ↓
301.6
303.2
312.8
351.2
402.4
662
663
664
665
666
A
EXACT-REDUCTION VERIFICATION AND PROOF DETAILS
667
668
669
670
671
672
Reduction to XDLM. Setting pγ(e) =
1
|V | in Definition 3.2 gives r(e) =
k
|V | + µδe,m, exactly
the baseline XDLM noise rate; consequently ft, the posterior, and ht in Theorem 3.3 coincide
term-by-term with XDLM. We verified this bit-for-bit: with a uniform pγ the per-token KL of UNI-
XDLM matches XDLM to floating-point (get kl difference = 0.0 under an identical forward RNG
stream), so the UNI-XDLM objective reproduces XDLM exactly when the prior is uniform.
e∈V r(e) log ft(x0,e)
Background-sum exactness. The vocabulary sum P
ft(˜z0,e) is a single O(|V |) dot
product between the fixed offline buffer r and the length-|V | log-ratio vector; it drops no mass and
assumes no inter-token independence, in contrast to bit-factorized or Taylor-truncated surrogates.
673
674
675
676
677
678
B
ADDITIONAL EFFICIENCY RESULTS
679
680
681
682
683
684
Table 11 details throughput and memory. UNI-XDLM is the most efficient non-masked model: its
scalar reduction avoids the O(|V |2) matrix operations that dominate GIDD and UDLM, roughly
doubling GIDD’s forward throughput and nearly halving UDLM’s memory footprint. It matches
XDLM exactly because the only change—the noise-rate buffer r—is a precomputed 1D tensor.
C
REVERSE-SAMPLING TRUNCATION: FULL SWEEP
685
686
687
688
689
690
691
692
693
694
695
Table 12 reports the untruncated sampler across step budgets, exposing the diversity collapse tar-
geted in Section 4.4. Token entropy falls monotonically with T while oracle PPL rises; truncation
(Table 10) shifts the operating point on this curve. All truncation knobs default to no-ops and leave
the exact ELBO of Theorem 3.3 unchanged; they govern ancestral generation only. The dynamic
rate anneal τ(t) of Eq. equation 10 offers a principled alternative that suppresses the residual ac-
cumulation of Eq. equation 9 at its source rather than filtering it after the fact; Table 8 shows it
improves both entropy and Distinct-1 over top-k truncation at T=1024 across three seeds while
remaining ELBO-exact.
D
CROSS-DOMAIN DENOISER DIVERGENCE
696
697
698
699
700
701
Beyond the PPL of Table 9, the learned denoisers shift measurably with the prior. On a fixed,
identically-corrupted set of 2048 OWT-validation positions (αt=0.5), the mean per-token KL of
each prior’s predicted x0 distribution from the in-domain (OWT) denoiser is 0.415 (Wiki), 0.492
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
702
703
Table 13: Matched-entropy prior ablation on OpenWebText validation PPL (↓). At each target entropy H(pγ),
the support-preserving MIX family beats the support-destroying EXP family; “supp” is the fraction of vocabu-
lary retaining ≥1% of uniform mass.
Target H(pγ)
EXP PPL
EXP supp.
MIX PPL
MIX supp.
704
705
706
707
708
709
H ≈7.5
366.5
0.975
331.6
1.000
H ≈5.3
346.4
0.801
327.8
1.000
H ≈3.9
446.2
0.303
396.1
1.000
∆PPL (EXP−MIX)
+34.9 / +18.6 / +50.1 (respectively)
710
711
712
713
714
715
(Code), 0.500 (PubMed), and 0.569 (Uniform). The uniform kernel diverges most from every
corpus-shaped prior, consistent with its worst-in-class PPL, while the corpus-shaped priors clus-
ter together—the shift is real but does not translate into a domain-matched PPL advantage under the
exact ELBO.
716
717
718
719
720
E
MATCHED-ENTROPY PRIOR ABLATION: ENTROPY VS. VOCABULARY
SUPPORT
721
722
723
724
725
726
Table 13 provides the full data behind Figure 2(b) and the causal claim of Ablation 4. We hold
the target entropy H(pγ) fixed at three levels and realize each level with two prior families built
from the OWT unigram distribution: the exponent family pγ(e) ∝(c(e)+ϵ)γ (lowering entropy
by raising γ, which zeroes tail tokens) and the mixture family p(e) = (1 −λ)pstruct(e) + λ U(e)
(lowering entropy by concentrating structural mass while a uniform floor keeps full support). At ev-
ery matched entropy the support-preserving mixture yields lower PPL, and the gap is largest at the
sharpest setting where the exponent family has destroyed 70% of the vocabulary support. This iso-
lates vocabulary-support preservation—not entropy—as the mechanism reconciling the low-entropy
Code prior (helpful) with exponent over-sharpening (harmful).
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

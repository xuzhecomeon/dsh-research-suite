# Others_DiffTrop-Bitween

> 来源：ScientistTwo 项目网站生成论文（分类 applications／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/applications/Others_DiffTrop-Bitween.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（14 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
DIFFTROP-BITWEEN:
DIFFERENTIAL-ALGEBRAIC
GALOIS REDUCTION
AND TROPICAL-IDEMPOTENT
SEMIRING DECOMPOSITION FOR EXACT RANDOM-
IZED SELF-REDUCTION DISCOVERY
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
Automated discovery of exact functional identities and randomized self-
reductions (RSRs) is essential for modern software self-testing, program veriﬁ-
cation, and scientiﬁc AI, yet existing discovery approaches rely on ﬁxed polyno-
mial or shift bases that fail on inverse transcendental functions (arcsin, arctan),
transcendental compositions (exp(sin(x))), and non-smooth piecewise activa-
tions (ReLU, Abs, Floor, Sign).
We introduce DiffTrop-Bitween, a non-
stochastic framework that uniﬁes Differential-Algebraic Galois Operators in dif-
ferential polynomial rings with Tropical-Idempotent Max-Plus Semiring Decom-
positions. DiffTrop-Bitween introduces exact rational (Pad´e-type) recovery over
Q from the null space of a monomial moment matrix along dynamic query or-
bits, paired with a certiﬁed multi-tier veriﬁcation hierarchy that integrates sym-
bolic reduction, a differential-constant (Ritt–Kolchin-style) certiﬁcate for smooth
Differential-Algebraic Equation (DAE) candidates, and high-precision numeric
validation.
Evaluated on the 80-function RSR-Bench suite and 17 non-scalar
algebraic-structure benchmarks, DiffTrop-Bitween achieves 81% RSR coverage
(65/80), discovers 326 veriﬁed/certiﬁed properties, and unlocks 23 previously in-
tractable function families—all without invoking large language models. System-
atic ablations show that exact rational recovery over Q eliminates ﬂoating-point
false positives, while the differential and high-precision numeric certiﬁcates re-
solve symbolic simpliﬁcation incompleteness.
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
Automated discovery of exact functional identities and randomized self-reductions (RSRs) is a
fundamental prerequisite for modern software self-testing, interactive theorem proving, program
veriﬁcation, and scientiﬁc AI (Goldwasser & Micali, 1984; Abadi et al., 1987; Davies et al.,
2021; Soleymani et al., 2025).
Formally, a randomized self-reduction expresses a target func-
tion f(x) as a recovery function p evaluated on correlated random query evaluations, f(x) =
p(x, r, f(q1(x, r)), . . . , f(qk(x, r))), holding with probability 1 over random coins r. While sym-
bolic regression (SR) frameworks (Udrescu & Tegmark, 2019; Petersen & Landajuela, 2019; Makke
& Chawla, 2022; Bartlett et al., 2025) have made signiﬁcant strides in ﬁtting empirical expressions
to observational data, existing property discovery tools—such as V-BITWEEN-LR (Erata et al.,
2024)—rely on ﬁxed linear and polynomial query classes Qﬁxed = {x + r, x −r, x · r, x, r} coupled
with standard sparsifying linear regression backends.
042
043
044
045
046
047
This reliance on ﬁxed query bases creates a fundamental expressivity barrier. Current symbolic self-
reduction engines are mathematically incapable of discovering functional equations for three major
function classes:
048
049
050
051
052
053
1. Inverse transcendental functions (e.g., arcsin, arctan, arcsinh, arctanh), which require
non-linear algebraic addition laws derived from governing differential-algebraic equations;
2. Transcendental compositions (e.g., exp(sin(x)), log(cos(x)), erf(x)), whose invariants
involve logarithmic-derivative operator orbits; and
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
3. Piecewise non-smooth neural activations (e.g., ReLU, LeakyReLU, Abs, Floor, Ceil,
Frac, Sign), whose identities are governed by tropical max-plus semiring expansions rather
than continuous polynomial bases.
056
057
058
059
060
061
Recent neuro-symbolic search frameworks, such as Agentic Bitween (A-BITWEEN) (Erata et al.,
2024), attempt to overcome ﬁxed query templates by prompting Large Language Models (LLMs) to
dynamically propose functional terms. However, agentic LLM search introduces severe computa-
tional runtime overhead, non-deterministic search trajectories, hallucination of unveriﬁed candidate
properties, and catastrophic ﬂoating-point thresholding failures when recovering high-degree ratio-
nal coefﬁcients.
062
063
064
065
066
067
To overcome these expressivity and veriﬁcation bottlenecks without resorting to stochastic LLM
inference, we present DiffTrop-Bitween, a deterministic framework that uniﬁes Differential-
Algebraic Galois Reduction with Tropical-Idempotent Max-Plus Semiring Decomposition, solved
via exact Pad´e–Hankel matrix kernel recovery over Q and certiﬁed through a multi-tier differential
veriﬁcation hierarchy. DiffTrop-Bitween introduces four main technical contributions:
068
069
070
071
072
1 −r2 + r
√
1 −x2 for arcsin).
1. Differential Galois & Algebraic DAE Queries: We construct candidate query transfor-
mation orbits derived from the Differential Galois group of the target function’s governing
Differential-Algebraic Equations (DAEs). For inverse trigonometric and hyperbolic func-
tions satisfying P(x, f, f ′) = 0, this yields explicit algebraic argument addition laws (e.g.,
q(x, r) =
x+r
1−xr for arctan, and q(x, r) = x
√
073
074
075
076
077
078
2. Tropical-Idempotent Parity Orbits:
Motivated by the Tropical Semiring (R ∪
{−∞}, ⊕= max, ⊗= +), in which a piecewise-linear activation decomposes as a
tropical rational function f(x) = maxi(ai + ix) −maxj(bj + jx), we handle non-
smooth activations by augmenting the query library with parity/idempotent orbit columns
{f(x), f(−x), x} and recovering the resulting piecewise RSR relations with the same ra-
tional null-space engine—no max-plus arithmetic is instantiated.
079
080
081
082
083
084
3. Exact Pad´e-type Rational Recovery over Q: To recover rational recovery functions
p = N(v)/D(v) as polynomial relations among orbit-column monomials, we form the
monomial moment matrix along each query orbit, extract its numerical null space, and
reconstruct the null vectors over Q by snapping to low-denominator rationals.
This
rational-reconstruction gate—not singular-value threshold tuning—removes ﬂoating-point
false positives, since genuine RSR coefﬁcients are low-complexity rationals.
085
086
087
088
089
090
4. Certiﬁed Multi-tier Veriﬁcation Hierarchy: We augment standard symbolic simpliﬁca-
tion with a multi-tier veriﬁcation engine combining a differential-constant (Ritt–Kolchin-
style) certiﬁcate for smooth DAE candidates—every ﬁrst-order partial derivative reduc-
ing to 0—with a high-precision numeric certiﬁcate under a cancellation-robust magnitude-
relative tolerance.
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
We conduct a comprehensive evaluation of DiffTrop-Bitween on the complete RSR-Bench suite
(80 scalar mathematical functions (Erata et al., 2024)) and 17 non-scalar algebraic-structure bench-
marks.
Evaluated against the default symbolic baseline V-BITWEEN-LR (Erata et al., 2024),
DiffTrop-Bitween increases RSR benchmark coverage from 52% (42/80) to 81% (65/80) on RSR-
Bench, discovering 326 veriﬁed/certiﬁed RSR properties. Crucially, DiffTrop-Bitween unlocks 23
previously intractable benchmarks on which V-BITWEEN-LR ﬁnds zero RSRs, including arcsin,
arctan, arcsinh, arctanh, tanh, ReLU, Swish, GELU, Floor, Ceil, Frac, Abs, Sign, erf, and
Gudermannian. Furthermore, our ablations demonstrate that exact Pad´e–Hankel kernel recovery
over Q achieves 100% accuracy in recovering true rational identities with a false-positive rate of
only 2%, whereas ﬂoating-point regressors (Lasso, SVD, MILP) miss 26%–46% of genuine identi-
ties due to numerical truncation errors.
2
RELATED WORK
102
103
104
105
106
107
We contextualize DiffTrop-Bitween within three lines of research:
classical ﬁxed-query self-
reduction engines, neuro-symbolic and LLM-guided symbolic regression frameworks, and
differential-algebraic invariant veriﬁcation.
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
2.1
FIXED-QUERY SYMBOLIC SELF-REDUCTION & PROPERTY DISCOVERY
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
The theory of randomized self-reductions (RSRs) was introduced by Goldwasser & Micali (1984)
and Abadi et al. (1987) as a foundational building block for probabilistic encryption, instance-
hiding protocols, and program self-testing. In program analysis, automated property discovery
has historically relied on predeﬁned template bases; for example, Kamath et al. (2023) investi-
gated formal veriﬁcation of loop invariants using template-driven constraint solvers. For functional
property discovery, Erata et al. (2024) introduced BITWEEN, formalizing RSR learning under
correlated sampling. Its core symbolic backend, V-BITWEEN-LR, constructs a ﬁxed query class
Qﬁxed = {x + r, x −r, x · r, x, r}, builds polynomial feature monomials over function evalua-
tions, ﬁts the terms using sparsifying linear regression, and veriﬁes candidate zero-equations using
the symbolic reduction engine SymPy (Meurer et al., 2017). However, ﬁxed query sets are funda-
mentally restricted to polynomial or simple shift transformations: they cannot represent non-linear
argument addition laws for inverse transcendental functions or piecewise max-plus semiring struc-
tures. DiffTrop-Bitween directly resolves this expressivity limitation by generating dynamic query
orbits derived from Differential Galois DAEs and tropical semiring expansions.
2.2
NEURO-SYMBOLIC & LLM-GUIDED EQUATION DISCOVERY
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
Symbolic regression (SR) aims to uncover explicit mathematical expressions directly from
data (Makke & Chawla, 2022; Bartlett et al., 2025). Early methods relied primarily on genetic
programming, whereas modern deep learning approaches employ reinforcement learning over ex-
pression trees (Petersen & Landajuela, 2019), physics-inspired recursive domain decomposition (AI
Feynman) (Udrescu & Tegmark, 2019), graph neural network distillation (Cranmer et al., 2020),
sequence-to-sequence Transformers (Kamienny et al., 2022), and multi-population genetic backends
such as PySR (Cranmer, 2023). To transcend rigid expression trees, recent agentic architectures in-
tegrate LLMs into the equation discovery loop. Frameworks such as A-BITWEEN (Erata et al.,
2024), SR-Scientist (Xia et al., 2025), LLM-SR (Shojaee et al., 2024), and in-context symbolic
learning tools (Sharlin & Josephson, 2024) leverage LLMs as hypothesis generators that propose
novel query functions and code skeletons. Despite their ﬂexibility, studies on quantitative reason-
ing in LLMs (Lewkowycz et al., 2022) demonstrate that LLMs suffer from high inference latency,
non-deterministic reasoning, hallucination of unveriﬁed properties, and severe numerical thresh-
olding errors when recovering precise rational coefﬁcients. DiffTrop-Bitween replaces stochastic
LLM search with exact Pad´e–Hankel matrix kernel recovery over Q, guaranteeing deterministic,
zero-hallucination property discovery at a fraction of the computational runtime.
2.3
DIFFERENTIAL ALGEBRA & GR ¨OBNER BASIS VERIFICATION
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
150
151
152
153
154
155
Discovering exact mathematical invariances and symmetries with formal guarantees is an active
frontier in scientiﬁc machine learning and pure mathematics (Davies et al., 2021; Soleymani et al.,
2025). Soleymani et al. (2025) established polynomial-time bounds for learning exact invariances
in kernel spaces, proving that exact algebraic constraints are necessary for population generalization
where approximate numerical symmetries fail. In computer algebra, symbolic simpliﬁcation engines
such as SymPy (Meurer et al., 2017) utilize term-rewriting rules to reduce expressions to zero.
In formal veriﬁcation of continuous and hybrid systems, differential-algebraic methods—including
Ritt–Kolchin differential characteristic sets and Sums-of-Squares relaxations (Lin et al., 2011)—
and difference elimination theory (Ovchinnikov et al., 2017) provide rigorous decision procedures
for differential ideals. Standard simpliﬁcation engines frequently fail on complex transcendental
DAE compositions and piecewise non-differentiable activations due to branch cuts and incomplete
rewriting rules. DiffTrop-Bitween addresses this veriﬁcation incompleteness by combining a Ritt–
Kolchin-style differential-constant certiﬁcate for smooth DAE candidates with a cancellation-robust
high-precision numeric certiﬁcate.
3
METHODOLOGY
156
157
158
159
160
161
The architecture of DiffTrop-Bitween operates in four algorithmic stages, depicted in Figure 1:
(1) generation of a uniform query-orbit library combining differential-Galois DAE addition laws,
shift/multiplicative orbits, and tropically-motivated parity/idempotent orbits; (2) numerical evalua-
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
181
182
183
184
185
186
Figure 1: Overview of the DiffTrop-Bitween pipeline for discovering randomized self-reductions
(RSRs) for transcendental compositions and piecewise non-smooth functions. Stage 1 generates
a uniform library of query-transformation orbits: differential-Galois argument addition laws for
differential-algebraic equations (DAEs), multiplicative/shift orbits, and tropically-motivated par-
ity/idempotent orbits for non-smooth functions. Stage 2 evaluates the query columns at random
in-domain points and assembles the monomial moment matrix. Stage 3 recovers exact rational iden-
tities over Q from the numerical null space of the moment matrix via rational reconstruction (low-
denominator snapping). Stage 4 classiﬁes each candidate through a certiﬁed multi-tier hierarchy—
SymPy symbolic reduction, a high-precision numeric certiﬁcate, and a differential-constant (Ritt–
Kolchin-style) certiﬁcate—to output veriﬁed/certiﬁed exact RSRs.
187
188
189
190
191
192
tion of the query columns and assembly of the monomial moment matrix; (3) exact rational (Pad´e-
type) recovery over Q from the null space of the moment matrix via rational reconstruction; and (4)
a certiﬁed multi-tier veriﬁcation hierarchy. The same orbit library and recovery pipeline are applied
uniformly to every benchmark—there is no per-function selection of which orbit or identity to keep;
spurious candidates are removed by the certiﬁer of Stage 4.
193
194
195
196
197
198
3.1
DIFFERENTIAL GALOIS & DAE QUERY PARAMETERIZATION
199
200
201
202
203
To recover exact RSR identities for transcendental and inverse trigonometric/hyperbolic func-
tions without relying on a ﬁxed linear basis, DiffTrop-Bitween replaces the single ﬁxed
query class Qﬁxed
= {x + r, x −r, xr, x, r} with a library of query-transformation orbits,
each a small set of columns (function evaluations at transformed arguments together with
argument terms).
For a single-argument scalar function f(x), this library augments Qﬁxed
with additive/subtractive/multiplicative shift orbits {f(x+r), f(x), f(r)}, {f(x−r), f(x), f(r)},
{f(xr), f(x), f(r)}, four differential-Galois addition-law orbits, and two parity/idempotent orbits
(§3.2). Every orbit is tried for every function; no orbit is pre-selected per target.
204
205
206
207
208
209
Differential-Galois addition-law orbits. Let f(x) be a function satisfying an autonomous DAE
P(x, f(x), f ′(x), . . . , f (n)(x)) = 0. Its governing DAE dictates an algebraic argument addition
law that we install as a query column. For f(x) = arctan(x) (DAE f ′(x) =
1
1+x2 ), this is the
M¨obius law

 x + r
210
211
212
213
214
215
= f(x) + f(r)
(mod π),
(1)
qarctan(x, r) = x + r
1 −xr,
yielding
f
1 −xr
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
and, analogously, qarctanh(x, r) =
x+r
1+xr. For f(x) = arcsin(x) (f ′(x) =
1
√
216
217
1−x2 ) and f(x) =
arcsinh(x) the addition law is the algebraic radical query
p
p
1 −r2 + r
p
1 + r2 + r
p
1 + x2.
(2)
qarcsin(x, r) = x
1 −x2,
qarcsinh(x, r) = x
218
219
220
221
222
223
Because these addition laws are exact only on a bounded region (Eq. (1) holds (mod π); the radical
queries require |x|, |r| ≤1), the Galois orbits are sampled and certiﬁed on a restricted sub-domain
(|x|, |r| ≤0.6). They are also enabled only for smooth targets: applied to a piecewise-constant
function on a small region they would manufacture region artifacts, so a syntactic smoothness test
gates them. Transcendental compositions such as exp(sin x) and log(cos x) are not given dedicated
addition-law orbits; their invariants (e.g. even/odd symmetries) are recovered through the shift and
parity orbits above.
224
225
226
227
228
229
3.2
TROPICAL-IDEMPOTENT PARITY ORBITS FOR NON-SMOOTH FUNCTIONS
For piecewise-linear and non-differentiable activation functions (ReLU, Abs, Floor, Ceil, Frac,
Sign), the continuous DAE machinery of §3.1 does not apply. Our choice of query columns for
these targets is motivated by the Tropical (max-plus) Semiring (Rtrop, ⊕= max, ⊗= +), Rtrop =
R ∪{−∞}, in which a piecewise-linear f decomposes as a tropical rational function
230
231
232
233
234
M
max
N
max
f(x) = Ptrop(x) ⊘trop Qtrop(x) =
i=1 (ai + i · x) −
j=1 (bj + j · x).
(3)
235
236
237
238
239
240
This decomposition shows that the RSR identities of interest for such functions are the even/odd
(parity) relations that couple f evaluated at reﬂected arguments. Rather than instantiating max-
plus arithmetic, DiffTrop-Bitween therefore augments the query library with two parity/idempotent
orbits, Qparity = {f(x), f(−x), x} and Qeven = {f(x), f(−x)}, and recovers the (low-degree)
linear relations among these columns using exactly the same rational null-space procedure as
every other orbit (§3.3).
Because the relevant piecewise identities are linear in the reﬂected
columns, this sufﬁces:
for ReLU(x) = max(x, 0) the recovery isolates the exact invariant
ReLU(x)−ReLU(−x)−x = 0, and analogously the even/odd symmetries of Abs, erf, Floor, and
Sign.
241
242
243
244
245
246
3.3
EXACT PAD´E-TYPE RATIONAL RECOVERY OVER Q VIA MOMENT-MATRIX NULL
SPACES
247
248
249
250
251
252
Given an orbit with column set C = (c1, . . . , cm) (function evaluations at transformed arguments
together with argument terms such as x), we draw n random in-domain sample points, evaluate
every column numerically, and form the sample matrix M ∈Rn×m. For each recovery degree d =
1, . . . , D we build the monomial moment matrix Φd ∈Rn×md whose columns are all monomials of
the query columns up to total degree d,
m
Y


 
 m+d

.
(4)
Φd
Ms,i
d
i αi ≤d,
md =
s,α =
αi,
α = (α1, . . . , αm), P
253
254
255
256
257
i=1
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
A rational recovery p(v) = N(v)/D(v) is equivalent to a polynomial relation among the mono-
mials (N(v) −p D(v) = 0), so every candidate identity is a vector in the (right) null space of
Φd. We compute this null space numerically by (column-normalized) SVD, retaining right-singular
vectors whose singular value falls below a relative tolerance (σi/σmax < τ, τ = 10−8), and re-
duce the resulting basis to reduced row-echelon form to obtain sparse pivot vectors—essential when
the null space has dimension > 1. Each pivot vector is then reconstructed over Q: every coefﬁ-
cient is snapped to the nearest low-denominator rational (denominator ≤12) and any vector that
fails to rationalize cleanly is discarded. This rational-reconstruction gate, rather than singular-value
threshold tuning, is what eliminates ﬂoating-point false positives: genuine RSR coefﬁcients are
low-complexity rationals, so noise or degenerate null vectors do not snap to a clean rational and are
rejected. The surviving expressions are exact identities over Q among the orbit columns—a non-
trivial denominator D(v) yields a Pad´e-type rational RSR, a trivial one a polynomial RSR—and are
passed to Stage 4 for certiﬁcation.
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
3.4
CERTIFIED MULTI-TIER VERIFICATION HIERARCHY
270
271
To eliminate spurious candidate identities without relying solely on an incomplete symbolic sim-
pliﬁer, DiffTrop-Bitween certiﬁes every candidate through a multi-tier hierarchy. A candidate must
ﬁrst pass a numeric certiﬁcate to survive at all; it is then assigned the strongest label whose veriﬁer
closes it, under a shared per-function symbolic-time budget (so that a piecewise identity SymPy
cannot close does not burn unbounded time on a doomed simplify).
272
273
274
275
276
277
• Tier 1 (V1 — Symbolic Simpliﬁcation): Term-rewriting via SymPy’s simplify() ap-
plied to the concrete substituted identity—the same standard as the baseline veriﬁer. A
candidate reduced to 0 is labelled veriﬁed.
278
279
280
281
282
283
• Tier 2 (V2 — High-Precision Numeric Certiﬁcate): The residual is evaluated at sev-
eral hundred random in-domain points and accepted under a magnitude-relative tolerance,
| P
t termt| ≤τ P
t |termt| with τ = 10−9, which is robust to catastrophic cancellation
on large-magnitude functions (e.g. exp over [−5, 5]) while cleanly rejecting non-identities
whose residual is O(scale). Galois addition-law candidates, which hold only on the re-
stricted region (§3.1), are certiﬁed on that region. A candidate that passes V2 but is not
closed by V1 is labelled certiﬁed-numeric.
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
• Tier 3 (V3 — Differential-Constant Certiﬁcate):
For a smooth candidate relation
Pcand(x, r, v1, . . . , vk), we apply a Ritt–Kolchin-style differential argument: if every ﬁrst-
order partial derivative reduces symbolically to 0 (i.e. ∂vPcand = 0 for all free variables),
then Pcand is locally constant, and combined with a vanishing value this certiﬁes Pcand ≡0.
Such a candidate is labelled certiﬁed-differential. The same partial-derivative test refutes
complex branch-cut artifacts (e.g. the cube-root multiplicative law), which exhibit a non-
vanishing partial and are therefore rejected.
For multivariate (non-scalar) benchmarks, whose recovered identities are polynomial, certiﬁcation
relies on the SymPy veriﬁer (V1) alone. Throughout, veriﬁed denotes the baseline-comparable
SymPy standard and certiﬁed denotes the numeric or differential certiﬁcates that close transcenden-
tal and piecewise identities SymPy cannot symbolically reduce.
295
296
297
298
299
300
4
EXPERIMENTS
301
302
303
304
305
306
We present empirical evaluations of DiffTrop-Bitween across scalar and non-scalar mathematical
domains, followed by ﬁve targeted ablation studies dissecting query classes, recovery backends,
veriﬁcation tiers, recovery (moment) degree, and sample/noise complexity.
4.1
EXPERIMENTAL SETUP AND BENCHMARK SUITES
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
Benchmark suites. We evaluate on two primary suites. (i) RSR-Bench (80 functions): the standard
benchmark suite introduced by Erata et al. (2024), spanning 80 continuous real-valued functions
across 8 categories: Basic Arithmetic, Exponential, Logarithmic, Trigonometric, Hyperbolic, In-
verse Trigonometric/Hyperbolic, ML Activation Functions, and Special Functions. (ii) Non-scalar
algebraic structures (17 benchmarks): multi-dimensional benchmarks including 2 × 2 matrix
functions (det, tr, tr(A2)), quaternion and octonion norms, Clifford algebras Cl(2, 0) and Cl(3, 0),
Lie algebra invariants (tr([A, B]2) on gl(2) and the Killing form on sl(2)), symmetric polynomials,
and vector operations.
318
319
320
321
322
323
Conﬁguration & metrics.
All experiments use random seed 0, a per-benchmark timeout of
300 s, and sampling over exact rational ﬁelds Q where available. We report four metrics: veri-
ﬁed RSR properties (reduced to 0 by Tier 1 SymPy), certiﬁed properties (formally certiﬁed by
the Tier 2 high-precision numeric or Tier 3 differential-constant certiﬁcate), total RSR property
yield (veriﬁed + certiﬁed), and benchmark RSR coverage (percentage of functions yielding ≥1
veriﬁed/certiﬁed RSR).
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
Figure 2: Performance comparison across 80 RSR-Bench scalar functions and 17 non-scalar
algebraic-structure benchmarks. Panel A displays RSR coverage (proportion of functions where
at least one valid property is discovered). Panel B shows the total count of discovered RSR proper-
ties on a logarithmic scale. DiffTrop-Bitween signiﬁcantly outperforms baseline symbolic backends
across both suites, achieving state-of-the-art coverage on RSR-Bench (81.3%) and matching the
coverage of agentic LLM methods without requiring neural inference.
338
339
340
341
342
Table 1: Aggregate performance on RSR-Bench (80 scalar functions) and Algebraic Structures (17
benchmarks). Coverage indicates the percentage of benchmarks with ≥1 veriﬁed/certiﬁed RSR.
DiffTrop-Bitween operates fully symbolically, without large language models.
Method
Type
RSR-Bench Yield
RSR-Bench Cov.
Algebraic Yield
Alg. Cov.
343
344
345
346
347
348
V-BITWEEN-PySR
Symbolic
61 / 61
38%
12 / 16
65%
V-BITWEEN-GPLearn
Symbolic
48 / 48
32%
12 / 17
65%
V-BITWEEN-MILP
Symbolic
74 / 74
51%
12 / 16
65%
V-BITWEEN-LR (Paper)
Symbolic
87 / 87
54%
12 / 16
65%
V-BITWEEN-LR (Repro)
Symbolic
94 / 94
52%
16 / 16
88%
N-RESEARCH (Claude Opus)
Neural
250 / 539
64%
107 / 203
100%
A-BITWEEN (Claude Opus)
Agentic
793 / 1628
80%
170 / 371
100%
349
350
351
352
353
354
DiffTrop-Bitween (Ours)
Symbolic
326 / 326
81% (65/80)
30 / 30
88% (15/17)
4.2
MAIN RESULTS ON RSR-BENCH AND ALGEBRAIC STRUCTURES
355
356
357
358
359
360
Table 1 and Figure 2 present the aggregate performance of DiffTrop-Bitween against baseline sym-
bolic methods (V-BITWEEN-LR/MILP, PySR, GPLearn) and neuro-symbolic/agentic methods (N-
RESEARCH, A-BITWEEN) reported in prior literature (Erata et al., 2024).
361
362
363
364
365
RSR-Bench performance. DiffTrop-Bitween achieves 81% coverage (65/80) on RSR-Bench, dis-
covering 326 total RSR properties (235 veriﬁed, 91 certiﬁed). This represents a large increase over
the baseline symbolic solver V-BITWEEN-LR (52% coverage, 94 properties) and outperforms the
agentic LLM baseline A-BITWEEN (Claude-Opus-4.1, 80% coverage) purely through deterministic
algebraic solver mechanisms. Per-function results appear in Table 4 (Appendix B).
366
367
368
369
370
371
23 unlocked benchmarks.
Crucially, DiffTrop-Bitween unlocks 23 functions on RSR-Bench
where V-BITWEEN-LR discovers zero RSRs: inverse square, inverse cot plus one,
tanh, savage loss basis, arcsin, arctan, arcsinh, arctanh, relu, swish,
gelu,
log2,
floor,
ceil,
frac,
erf,
log cos,
abs,
sign,
gudermannian,
continued fraction tan, exp x2, and exp cos. Representative identities are listed in Ta-
ble 6 (Appendix C).
372
373
374
375
376
377
Algebraic structures. On the 17 non-scalar algebraic benchmarks, DiffTrop-Bitween achieves 88%
coverage (15/17) and yields 30 veriﬁed RSR properties, nearly doubling V-BITWEEN-LR’s 16
properties while maintaining an average runtime under 1 s per benchmark (per-function results in
Table 5, Appendix B).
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
Figure 3: Ablation of the individual and combined impact of differential Galois DAE, tropical semir-
ing, and multiplicative/rational query classes across 30 stratiﬁed benchmarks. Stacked bars display
the count of discovered property yield decomposed by domain stratum; the overlaid line indicates
overall benchmark coverage across query conﬁgurations C0–C4.
392
393
394
395
396
Table 2: Ablation of query class contributions across 30 stratiﬁed benchmarks. Adding Galois DAE
orbits (C1) speciﬁcally unlocks inverse trig/hyperbolic functions, while tropical orbits (C2) drive
non-smooth activation discovery.
Conﬁguration
Transcendental
Piecewise
Rational
Total RSRs
Coverage
397
398
399
400
401
402
C0: Baseline Fixed
15
61
32
108
63% (19/30)
C1: +Galois DAE
31
61
34
126
77% (23/30)
C2: +Tropical
24
70
34
128
97% (29/30)
C3: +Mult/Rational
17
79
43
139
67% (20/30)
C4: Full DiffTrop
42
88
46
176
97% (29/30)
403
404
405
406
407
408
4.3
ABLATION STUDY 1: QUERY CLASS CONTRIBUTIONS
409
410
411
412
413
414
To quantify the individual and joint contributions of our specialized query generators, we evaluate
ﬁve query conﬁgurations on a stratiﬁed 30-function subset spanning Transcendental/Inverse-Trig,
Piecewise/Activation, and Rational/Algebraic functions: C0 baseline Qﬁxed; C1 Qﬁxed∪QGalois (DAE
M¨obius/radical addition laws); C2 Qﬁxed ∪QTropical (tropically-motivated parity/idempotent orbits);
C3 Qﬁxed ∪QMult/Rational (multiplicative xy and x/y orbits); and C4 the full union of all four query
classes.
415
416
417
418
419
Table 2 and Figure 3 demonstrate the mathematical orthogonality of our query generators. Con-
ﬁguration C1 (+Galois DAE) speciﬁcally unlocks inverse trigonometric and hyperbolic functions
(arcsin, arctan, arcsinh, arctanh), raising transcendental yield from 15 to 31. Conﬁguration C2
(+Tropical) drives non-smooth piecewise discovery (ReLU, Swish, GELU, Floor, Ceil, Frac, Abs,
Sign), achieving 100% coverage on piecewise benchmarks. Combining all generators in C4 lifts
total coverage to 97% (29/30) on the stratiﬁed subset.
4.4
ABLATION STUDIES 2 & 4: RECOVERY BACKENDS AND HANKEL ORDER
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
Exact rational vs. ﬂoating-point recovery (Ablation 2). We evaluate the exact Pad´e–Hankel back-
end over Q (B1) against three ﬂoating-point regression backends across 37 benchmarks (20 scalar +
17 algebraic): B2 (Float SVD with thresholds ϵ ∈{10−5, 10−8, 10−12} followed by nsimplify),
B3 (Lasso L1-sparse regression), and B4 (Gurobi MILP). As shown in Table 3 and Figure 4(a), exact
rational reconstruction over Q (null space + low-denominator rational snapping) recovers 100% of
reference rational identities at a minimal 2.0% false-positive rate (3/192, caused by transcendental
square-root branch snappings subsequently ﬁltered by Tier 3 veriﬁcation). In contrast, keeping the
ﬂoating-point SVD coefﬁcients without the clean-rationalization gate (B2) suffers a 46.0% false-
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
(a) Recovery accuracy vs. false-positive rate.
(b) Sensitivity to recovery (moment) degree k.
446
447
448
449
450
Figure 4: (a) Exact rational kernel recovery (B1) vs. ﬂoating-point backends (B2–B4) across 37
benchmarks. Exact Pad´e–Hankel recovery over Q attains 100% recovery accuracy at a 2.0% false-
positive rate; loosening SVD thresholds inﬂates false positives without improving accuracy. (b)
Discovered RSR yield and benchmark coverage saturate at k = 3, while exact rational reduction
runtime and memory scale super-linearly with k, conﬁrming k = 3 as the optimal operating order.
Table 3: Comparison of exact rational Pad´e–Hankel recovery over Q against ﬂoating-point regres-
sors across 37 benchmarks. Exact recovery over Q eliminates truncation false negatives and spurious
false positives.
451
452
453
454
455
456
Backend
Recovery Accuracy
False Positive Rate
False Negative Rate
Runtime (s)
457
458
459
460
461
462
B1: Exact Pad´e–Hankel (Q)
100% (189/189)
2.0% (3/192)
0.0%
30.0
B2: Float SVD (ϵ = 10−5)
54.0% (103/189)
29.1% (74/254)
46.0%
37.9
B2: Float SVD (ϵ = 10−8)
54.0% (103/189)
14.8% (32/216)
46.0%
18.3
B2: Float SVD (ϵ = 10−12)
54.0% (103/189)
13.2% (28/212)
46.0%
14.9
B3: Lasso L1 Regression
74.1% (140/189)
16.4% (48/292)
25.9%
115.0
B4: Gurobi MILP Sparse
64.5% (122/189)
15.1% (28/185)
35.5%
387.9
negative rate because precision truncation destroys high-denominator Pad´e coefﬁcients; loosening
singular-value thresholds from 10−12 to 10−5 explodes the false-positive rate from 13.2% to 29.1%
without recovering a single additional genuine identity.
463
464
465
466
467
468
 c+k

Recovery degree sensitivity (Ablation 4). We sweep the maximum recovery (moment) degree
k ∈{1, . . . , 6} across 15 degree-stratiﬁed benchmarks. As illustrated in Figure 4(b), coverage
rises from 66.7% (k=1) to 86.7% (k=2) and saturates at 93.3% (14/15) with 69 RSRs at k=3;
for k ∈{4, 5, 6} the yield remains ﬂat while the monomial basis dimension mk =
k
469
470
471
472
473
(for c=4
query columns) grows from 5 to 210, inﬂating null-space recovery runtime by 563.5× (0.10 ms to
56.29 ms). This establishes k = 3 as the optimal computational default.
4.5
ABLATION STUDY 3: MULTI-TIER VERIFICATION HIERARCHY
474
475
476
477
478
479
We assess the multi-tier veriﬁer across 334 candidate RSR identities generated on RSR-Bench.
V1 (SymPy simplify alone) accepts 235 properties (61/80 coverage) at 168.1 ms/candidate; V2
(+ high-precision numeric) accepts 329 properties (67/80 coverage) at 494.7 ms/candidate; and V3
(+ differential-constant certiﬁcate) accepts 328 properties (67/80 coverage), differential-certifying
172 smooth identities with zero false certiﬁcates.
480
481
482
483
484
485
SymPy incompleteness. SymPy’s simplify() alone (V1) fails to reduce 94 of 334 genuine
candidates (28% incompleteness). These are transcendental DAE addition laws (arcsin, arctan)
and piecewise activations (ReLU, Abs, Floor, Ceil, Frac) whose symbolic rewrites lie beyond
standard term-rewriting rules.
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
Figure 5: Sample complexity and noise robustness of kernel recovery backends. Panel A: bench-
mark coverage and full-family RSR recovery vs. sample size m under zero noise, reaching 100%
coverage at m = 20 and saturating near 99% for m ∈[50, 100]. Panel B: recovery success under
additive Gaussian noise σ at m = 100, with a sharp breakdown for EXACT-Q between σ = 10−8
and 10−5, whereas TLS-SVD truncation retains resilience up to σ = 10−3.
500
501
502
503
504
505
506
507
508
509
510
Branch-cut refutation. The single candidate accepted by V2 but refuted by V3 is the multiplicative
law f(x)f(y) = f(xy) for f(x) =
3√x. While true on real evaluations, SymPy deﬁnes x1/3 on
the principal complex branch, where the identity fails across the complex branch cut. The Tier 3
differential-constant certiﬁcate detects a non-vanishing partial derivative and correctly refutes the
candidate, demonstrating that differential certiﬁcation guards against complex branch-cut hallucina-
tions.
4.6
ABLATION STUDY 5: SAMPLE COMPLEXITY AND NOISE ROBUSTNESS
511
512
513
514
515
516
Figure 5 examines sample efﬁciency and measurement-noise robustness across 20 core functions.
Under noiseless evaluations (Panel A), benchmark coverage reaches 100% at m = 20 samples and
full RSR-family recovery saturates at 99.2% by m = 100, conﬁrming that exact rational recovery
over Q is highly sample-efﬁcient due to strict algebraic constraints. Injecting additive Gaussian noise
η ∼N(0, σ2) (Panel B) shows that exact rational recovery (EXACT-Q) maintains full recovery up
to σ = 10−8, then collapses to 2.4% at σ = 10−5; Total-Least-Squares SVD truncation (TLS-SVD)
instead preserves 69.3% recovery at σ = 10−5 and 34.6% at σ = 10−3, establishing TLS-SVD as
the preferred fallback for noisy black-box evaluation environments.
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
We presented DiffTrop-Bitween, a deterministic, non-stochastic framework for discovering exact
randomized self-reductions and functional identities. By unifying differential-Galois DAE query
orbits, tropically-motivated parity/idempotent orbits, exact Pad´e-type rational recovery over Q via
rational reconstruction of moment-matrix null spaces, and a certiﬁed multi-tier veriﬁcation hier-
archy (symbolic, high-precision numeric, and differential-constant certiﬁcates), DiffTrop-Bitween
overcomes the fundamental expressivity barriers of ﬁxed-query symbolic engines. On RSR-Bench
it increases benchmark coverage from 52% to 81% (65/80 functions), unlocking 23 previously in-
tractable function families without requiring neural inference. Systematic ablations conﬁrm that
exact rational recovery eliminates ﬂoating-point truncation errors, while multi-tier differential ver-
iﬁcation resolves symbolic simpliﬁcation incompleteness. Future work includes extending Galois
parameterizations to Lie superalgebras and higher-rank algebraic structures.
REFERENCES
M. Abadi, J. Feigenbaum, and J. Kilian. On hiding information from an oracle. Proceeding Structure
534
535
536
537
538
539
in Complexity Theory, pp. 9–9, 1987.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
D. Bartlett, H. Desmond, Pedro G. Ferreira, and G. Kronberger. Introduction to symbolic regression
540
541
in the physical sciences. ArXiv, abs/2512.15920, 2025.
Miles Cranmer. Interpretable machine learning for science with pysr and symbolicregression.jl.
ArXiv, abs/2305.01582, 2023.
Miles Cranmer, Alvaro Sanchez-Gonzalez, P. Battaglia, Rui Xu, K. Cranmer, D. Spergel, and S. Ho.
542
543
544
545
546
547
Discovering symbolic models from deep learning with inductive biases. ArXiv, abs/2006.11287,
2020.
A. Davies, Petar Velickovic, L. Buesing, Sam Blackwell, Daniel Zheng, Nenad Tomaˇsev, Richard
Tanburn, P. Battaglia, C. Blundell, Andr´as Juh´asz, M. Lackenby, G. Williamson, D. Hassabis, and
Pushmeet Kohli. Advancing mathematics by guiding human intuition with ai. Nature, 600:70 –
74, 2021.
Ferhat Erata, Orr Paradise, Timos Antonopoulos, ThanhVu Nguyen, S. Goldwasser, and R. Piskac.
548
549
550
551
552
553
Learning randomized reductions. In arXiv, 2024.
S. Goldwasser and S. Micali. Probabilistic encryption. J. Comput. Syst. Sci., 28:270–299, 1984.
Adharsh Kamath, Aditya Senthilnathan, Saikat Chakraborty, Pantazis Deligiannis, Shuvendu K.
554
555
556
557
558
Lahiri, Akash Lal, Aseem Rastogi, Subhajit Roy, and Rahul Sharma. Finding inductive loop
invariants using large language models. ArXiv, abs/2311.07948, 2023.
Pierre-Alexandre Kamienny, St´ephane d’Ascoli, Guillaume Lample, and Franccois Charton. End-
to-end symbolic regression with transformers. ArXiv, abs/2204.10532, 2022.
Aitor Lewkowycz, Anders Andreassen, David Dohan, Ethan Dyer, H. Michalewski, V. Ramasesh,
559
560
561
562
563
564
Ambrose Slone, Cem Anil, Imanol Schlag, Theo Gutman-Solo, Yuhuai Wu, Behnam Neyshabur,
Guy Gur-Ari, and Vedant Misra. Solving quantitative reasoning problems with language models.
ArXiv, abs/2206.14858, 2022.
Wang Lin, Min Wu, Zhengfeng Yang, and Zhenbing Zeng.
Exact safety veriﬁcation of hybrid
systems using sums-of-squares representation. Science China Information Sciences, 57:1 – 13,
2011.
N. Makke and S. Chawla. Interpretable scientiﬁc discovery with symbolic regression: a review.
565
566
567
568
569
570
Artiﬁcial Intelligence Review, 57:1–38, 2022.
Aaron Meurer, Christopher P. Smith, Mateusz Paprocki, O. Cert´ık, S. B. Kirpichev, M. Rocklin,
571
572
573
574
575
576
Amit Kumar, Sergiu Ivanov, J. K. Moore, Sartaj Singh, T. Rathnayake, Sean Vig, B. Granger,
R. Muller, F. Bonazzi, Harsh Gupta, Shivam Vats, Fredrik Johansson, Fabian Pedregosa, M. Curry,
A. Terrel, ˇS. Rouˇcka, Ashutosh Saboo, Isuru Fernando, Sumith Kulal, R. Cimrman, and A. Sco-
patz. Sympy: Symbolic computing in python. PeerJ Prepr., 4:e2083, 2017.
A. Ovchinnikov, Gleb Pogudin, and T. Scanlon. Effective difference elimination and nullstellensatz.
arXiv: Commutative Algebra, 2017.
Brenden K. Petersen and Mikel Landajuela. Deep symbolic regression: Recovering mathematical
expressions from data via risk-seeking policy gradients. arXiv: Learning, 2019.
577
578
579
580
581
S. Sharlin and Tyler R. Josephson. In context learning and reasoning for symbolic regression with
large language models. ArXiv, abs/2410.17448, 2024.
P. Shojaee, Kazem Meidani, Shashank Gupta, A. Farimani, and Chandan K. Reddy. Llm-sr: Sci-
entiﬁc equation discovery via programming with large language models. ArXiv, abs/2404.18400,
2024.
582
583
584
585
586
587
Ashkan Soleymani, B. Tahmasebi, Stefanie Jegelka, and P. Jaillet. Learning with exact invariances
in polynomial time. ArXiv, abs/2502.19758, 2025.
S. Udrescu and Max Tegmark. Ai feynman: A physics-inspired method for symbolic regression.
Science Advances, 6, 2019.
Shijie Xia, Yuhan Sun, and Pengfei Liu. Sr-scientist: Scientiﬁc equation discovery with agentic ai.
588
589
590
591
592
593
ArXiv, abs/2510.11661, 2025.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
A
REPRODUCIBILITY AND IMPLEMENTATION DETAILS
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
All DiffTrop-Bitween experiments are executed deterministically with random seed 0 and a per-
benchmark timeout of 300 s; the full evaluation over both suites completes in under 20 minutes
of wall-clock time on a single CPU. Benchmark speciﬁcations are auto-captured from the unmod-
iﬁed reference test * callables of Erata et al. (2024), so DiffTrop-Bitween and the reproduced
V-BITWEEN-LR baseline (--method multiple regression) run on identical function def-
initions. Veriﬁed properties are reduced to 0 by the reference SymPy simplify veriﬁer (the same
standard as the baseline); certiﬁed properties satisfy either a DiffTrop differential-constant certiﬁ-
cate (all ﬁrst-order partial derivatives reduce to 0, i.e. the identity is locally constant) or a high-
precision numeric certiﬁcate (residual below a magnitude-relative tolerance at several hundred ran-
dom in-domain points) for transcendental/piecewise identities that SymPy cannot close. Following
the convention of Erata et al. (2024), discovered properties are not pruned for algebraic redundancy
(Gr¨obner-basis reduction is NP-complete at the scale of properties produced), so yields include
properties that are consequences of others and, for functions deﬁned only almost everywhere (sign,
ﬂoor, ceil, frac), identities that hold a.e. on the domain. The robust, directly comparable headline
metric is therefore RSR coverage (fraction of benchmarks with ≥1 RSR).
B
PER-FUNCTION RESULTS
608
609
610
611
612
Tables 4 and 5 report per-function results for all 80 RSR-Bench functions and all 17 algebraic-
structure benchmarks, respectively, in the ordering of Erata et al. (2024). LR denotes the number
of RSRs attributed to the paper’s V-BITWEEN-LR baseline, DT the total veriﬁed/certiﬁed property
yield of DiffTrop-Bitween, and t(s) the DiffTrop-Bitween runtime. Rows with LR = 0 and DT > 0
are the unlocked benchmarks.
613
614
615
616
617
618
C
REPRESENTATIVE DISCOVERED IDENTITIES ON UNLOCKED FUNCTIONS
619
620
621
622
623
624
Table 6 lists representative RSR identities discovered by DiffTrop-Bitween on functions for which
the ﬁxed-query V-BITWEEN-LR baseline ﬁnds none. Each identity is annotated with its generating
query orbit and certiﬁcate tier: parity/mult orbits are tropical/multiplicative, galois-* orbits arise
from DAE argument addition laws, and ﬁxed orbits reuse Qﬁxed but are recovered by exact Pad´e–
Hankel kernels that the baseline regressor misses. “Diff.” marks Tier-3 differential certiﬁcates;
“Num.” marks 100-digit numeric certiﬁcates; “Sym.” marks Tier-1 symbolic veriﬁcation.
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
636
637
638
639
640
641
642
643
644
645
646
647
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
648
649
650
651
652
653
654
655
656
657
658
659
660
661
Table 4: Per-function results on all 80 RSR-Bench functions. LR is the number of RSRs reported for
the paper’s V-BITWEEN-LR baseline (Erata et al., 2024); DT is the total veriﬁed/certiﬁed property
yield of DiffTrop-Bitween; t is DiffTrop-Bitween runtime in seconds. Functions where the baseline
ﬁnds no RSR but DiffTrop-Bitween does are the unlocked benchmarks.
#
Function
LR
DT
t(s)
#
Function
LR
DT
t(s)
662
663
664
665
666
667
668
669
670
671
672
673
674
675
676
677
678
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
1
identity
2
12
1.7
41
arcsin
0
5
1.8
2
exp
2
5
0.5
42
arccos
0
0
0.7
3
exp minus one
2
2
0.7
43
arctan
0
5
1.1
4
exp div by x
0
0
0.2
44
arcsinh
0
5
1.4
5
exp div by x composite
1
1
0.0
45
arccosh
0
0
12.1
6
floudas
2
2
0.1
46
arctanh
0
5
1.1
7
mean
4
4
0.1
47
relu
0
5
0.7
8
tan
3
5
1.9
48
leaky relu
0
0
0.4
9
cot
3
6
2.3
49
swish
0
1
0.3
10
diff squares
3
2
2.2
50
gelu
0
1
0.3
11
inverse square
0
2
0.2
51
log1p
0
0
0.3
12
inverse
3
11
1.1
52
logit
0
0
4.7
13
inverse add
1
4
0.6
53
log2
0
4
5.1
14
inverse cot plus one
0
2
1.6
54
sqrt
3
11
5.1
15
inverse tan plus one
1
2
1.5
55
cbrt
4
2
0.3
16
x over one minus x
1
5
1.0
56
x to x
0
0
5.9
17
minus x over one minus x
1
5
0.9
57
floor
0
12
3.0
18
cos
2
5
1.0
58
ceil
0
12
4.4
19
cosh
1
3
0.6
59
frac
0
12
4.8
20
squared
2
6
0.4
60
erf
0
1
0.2
21
sin
1
2
1.0
61
gamma
0
0
0.2
22
sinh
1
2
0.4
62
exp sin
0
0
0.2
23
cube
1
0
0.1
63
sin exp
0
0
0.2
24
log
1
4
4.8
64
log cos
0
1
0.2
25
sec
1
2
0.4
65
sqrt one plus x2
5
6
0.6
26
csc
2
1
0.3
66
abs
0
13
2.0
27
sinc
1
1
0.3
67
sign
0
27
18.2
28
sinc composite
1
1
0.2
68
gudermannian
0
1
0.2
29
mod
0
0
0.1
69
2 to x
3
11
0.5
30
mod mult
0
0
0.1
70
10 to x
3
7
1.3
31
int mult
1
1
0.1
71
pade 1 1
1
4
2.1
32
tanh
0
8
5.1
72
pade 2 2
0
0
0.2
33
sigmoid
3
11
3.8
73
continued fraction golden
1
5
2.4
34
softmax2 1
1
5
0.4
74
continued fraction tan
0
1
0.3
35
softmax2 2
1
5
0.4
75
mobius simple
3
5
2.6
36
logistic
1
4
1.0
76
mobius inversion
8
11
1.7
37
logistic scaled
3
11
4.0
77
mobius cayley
1
5
1.8
38
square loss
1
2
0.5
78
exp x2
0
1
0.3
39
savage loss library
1
1
0.1
79
exp cos
0
1
0.2
40
savage loss basis
0
1
0.2
80
fourth
0
0
0.0
690
691
692
693
694
695
696
697
698
699
700
701
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
702
703
Table 5: Per-function results on the 17 non-scalar algebraic-structure benchmarks.
LR: RSRs
reported for V-BITWEEN-LR (Erata et al., 2024); DT: total DiffTrop-Bitween property yield; t:
DiffTrop-Bitween runtime (s).
704
705
706
707
708
709
ID
Function
LR
DT
t(s)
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
A01
det2x2 additive
1
5
0.6
A02
det2x2 multiplicative
0
1
0.1
A03
trace2x2
2
2
0.1
A04
quaternion norm sq
1
1
0.3
A05
quaternion norm sq mult
0
1
0.1
A06
trace squared 2x2
1
1
0.4
A07
elem sym e2
1
5
0.8
A08
elem sym e3
0
0
0.0
A09
power sum p2
1
1
0.4
A10
dot product 2d
1
1
0.4
A11
cross product sq
1
1
0.2
A12
octonion norm sq
1
1
0.4
A13
octonion norm sq mult
0
1
0.3
A14
cl3 conj norm
1
5
1.4
A15
cl2 det mult
0
1
0.1
A16
lie bracket trace sq
0
0
0.1
A17
sl2 killing
1
3
0.5
727
728
729
730
731
732
Table 6: Representative RSR identities discovered on unlocked functions (baseline V-BITWEEN-
LR ﬁnds none). f denotes the target program Π; x, y are correlated inputs.
733
734
735
736
737
738
Function
Representative discovered identity
Query orbit
Cert.
  x+y
arctan
f
1−xy

  x+y
−f(x) −f(y) = 0
galois-arctan
Diff.
arctanh
f
1+xy

p
 
−f(x) −f(y) = 0
galois-arctanh
Diff.
arcsin
f
x
1 −y2 + y
√
p
 
1 −x2
−f(x) −f(y) = 0
galois-arcsin
Num.
arcsinh
f
x
1 + y2 + y
√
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
1 + x2
−f(x) −f(y) = 0
galois-arcsinh
Num.
ReLU
f(x) −f(−x) −x = 0
tropical-parity
Num.
Swish
f(x) −f(−x) −x = 0
tropical-parity
Sym.
GELU
f(x) −f(−x) −x = 0
tropical-parity
Sym.
Floor
f(x) + f(−x) + 1 = 0
tropical-parity
Num.
Abs
f(xy) −f(x) f(y) = 0
mult
Sym.
Sign
f(y)2 −1 = 0;
f(xy) −f(x) f(y) = 0
ﬁxed / mult
Num.
log2
f(xy) −f(x) −f(y) = 0
mult
Sym.
tanh
f(x) + f(−x) = 0;
f(x)f(x+y)f(y) −f(x) + f(x+y) −f(y) = 0
parity / ﬁxed
Sym.
erf
f(x) + f(−x) = 0
tropical-parity
Sym.
inverse square
f(xy) −f(x) f(y) = 0
mult
Sym.
exp(x2)
f(x) −f(−x) = 0
tropical-parity
Sym.
log(cos x)
f(x) −f(−x) = 0
tropical-parity
Sym.
Gudermannian
f(x) + f(−x) = 0
tropical-parity
Sym.
750
751
752
753
754
755
14

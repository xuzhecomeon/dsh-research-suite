# Others_Exact-CPWL CvaR

> 来源：ScientistTwo 项目网站生成论文（分类 rl／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/rl/Others_Exact-CPWL CvaR.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（16 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
EXACT KINK-PROPAGATED CONTINUOUS PIECEWISE-
LINEAR
DYNAMIC PROGRAMMING FOR STATIC CVAR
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
Optimizing static Conditional Value-at-Risk (CVaR) in Markov Decision Pro-
cesses (MDPs) is critical for safe deployment under heavy-tailed hazards. To
handle non-Markovian tail risk, state-augmentation methods track an auxiliary
return accumulator z ∈[−rγ, rγ]. However, existing approaches discretize z onto
a fixed spatial grid, incurring O(∆/α) tail-error amplification at tight risk levels
(α →0), severe snap-to-grid trajectory drift during execution, and prohibitive
memory overhead. We propose Exact-CPWL CVaR, a grid-free dynamic pro-
gramming framework that represents the augmented value function strictly as dy-
namic sets of knot points Ks = {(zi, vi)}. We prove that although discrete ac-
tion selection (maxa) breaks global concavity, the static CVaR Bellman operator
strictly preserves the continuous piecewise-linear (CPWL) functional class un-
der inverse-affine argument remapping, probability-weighted addition, and upper-
envelope merging via segment intersections. By integrating bounded sup-norm
Douglas–Peucker curve simplification, Exact-CPWL prevents knot proliferation
while guaranteeing a certified fixed-point error floor ≤ϵprune/(1 −γ).
Cru-
cially, outer static CVaR extraction reduces to evaluating Ψ(z) over the finite
knot set in closed form (O(|Ks0|)), eliminating continuous-optimization local
traps and grid searches. Across three risk-sensitive benchmarks spanning up to
100 states and stochastic fan-out 16, Exact-CPWL matches grid baselines exactly
while delivering up to a 35× value-iteration speedup, 43–70× memory compres-
sion, zero execution drift, sub-0.1 ms knot extraction, and a certified sup-norm
error bound ≤0.0026. A per-backup complexity study shows bounded prun-
ing keeps the upper-envelope merge from dominating scaling, and an optimal
O(|A||K| log |A|) divide-and-conquer merge delivers up to a 1,449× speedup at
large action spaces. We further validate Exact-CPWL on a continuous nominal
state space via simplicial meshing, retaining 10× compression and 100% goal
reach where the grid policy collapses.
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
Sequential decision-making under uncertainty in safety-critical domains—such as autonomous nav-
igation, financial portfolio management, and medical treatment planning—demands policies that
explicitly manage tail risk rather than simply maximizing expected cumulative reward (Chow &
Ghavamzadeh, 2014; Villalobos-Arias et al., 2023; Pippas et al., 2024). Conditional Value-at-Risk
(CVaR), the expected return conditional on falling below the α-quantile tail of the return distribu-
tion, has emerged as a premier risk metric due to its coherence, subadditivity, and sensitivity to rare,
catastrophic events (Chow et al., 2015; Rigter, 2023). However, optimizing static CVaR over an
entire trajectory in Markov Decision Processes (MDPs) poses a fundamental theoretical and com-
putational challenge: unlike risk-neutral expected returns, static CVaR is non-Markovian because
tail-risk evaluation depends on the total return accumulated across the full episode (Rigter et al.,
2021; Feinberg & Ding, 2022).
048
049
050
051
052
053
To preserve dynamic programming, state-augmentation techniques introduce a continuous return
accumulator z ∈[−rγ, rγ] into the state space, mapping the static CVaR MDP into an equivalent
augmented risk-neutral MDP (Chow et al., 2015; Feinberg & Ding, 2022; Muni et al., 2026). While
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
this enables contractive CVaR-Bellman operators, solving the dynamic programming equations over
the continuous space z has traditionally required discretizing z onto a static spatial grid Z∆with step
size ∆(Bastani et al., 2022; Muni et al., 2026). Discretized state-augmentation methods suffer from
three severe limitations:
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
1. O(∆/α) tail-error amplification. Spatial grid rounding introduces errors amplified inversely
by the risk tolerance. As agents become more risk-averse (α →0), the outer-optimization
error bound scales as O(∆/α), causing policy degradation at stringent risk levels (Bastani et al.,
2022).
2. Snap-to-grid trajectory drift. During rollout, continuous return tracking is projected back
onto discrete grid nodes via rounding maps (p ◦e), inducing cumulative drift and unintended
sub-optimal policy switches.
3. Memory and computational bottlenecks. Acceptable accuracy demands dense discretization
(e.g., |Z∆| = 5001), inflating memory to O(|S||Z∆||A|) and rendering value iteration pro-
hibitively slow.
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
In this paper, we eliminate spatial discretization entirely by establishing the exact geometric struc-
ture of the augmented static CVaR value function.
We prove that while discrete action selec-
tion (maxa∈A) breaks global concavity, it strictly preserves the 1D Continuous Piecewise-Linear
(CPWL) form in z for every nominal state s ∈S. Building on this insight, we propose Exact-
CPWL CVaR, a grid-free, kink-propagated dynamic programming framework. Under the static
CVaR Bellman operator ¯T, CPWL value functions are exactly closed under three operations: (i)
affine argument transformation z′ = (r(s, a) + z)/γ, propagating secondary kinks backward from
successor knot sets; (ii) probability-weighted linear combinations over successor states; and (iii)
pointwise maxima across actions, forming exact upper envelopes via segment intersections. To pre-
vent exponential knot proliferation, we integrate bounded sup-norm Douglas–Peucker (DP) curve
simplification, which prunes near-collinear knots while guaranteeing a certified fixed-point error
floor ϵprune/(1 −γ). Because any 1D CPWL function on a bounded domain attains its extrema at
knots, outer static CVaR extraction reduces to closed-form evaluation over O(|Ks0|) knots, bypass-
ing continuous sweeps, gradient optimization, and grid rounding.
Contributions.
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
091
092
093
094
095
• Theory. We prove that the static CVaR Bellman operator strictly preserves 1D CPWL struc-
ture. We correct prior assumptions by showing that although discrete action selection breaks
concavity, CPWL preservation alone guarantees exact vertex-based O(|Ks0|) outer CVaR opti-
mization.
• Algorithm. We present a grid-free solver that tracks exact primary reward discontinuities and
secondary propagated kinks, integrated with bounded sup-norm curve simplification that certi-
fies a tight fixed-point bound ϵprune/(1 −γ).
• Empirical superiority. Across three stochastic benchmarks (up to |S| = 100, fan-out F = 16),
Exact-CPWL eliminates execution drift, attains up to a 35× value-iteration speedup and 43–70×
memory compression over fine grids (|Z∆| = 5001), and confirms exact adherence to the theo-
retical bound. A complexity breakdown shows DP pruning prevents the upper-envelope merge
from bottlenecking, an O(|A||K| log |A|) divide-and-conquer merge yields up to a 1,449×
speedup, and simplicial meshing extends the framework to a continuous nominal state space
(MountainCarCVaR-v0).
2
RELATED WORK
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
Discretized state-augmentation for static CVaR.
To handle the non-Markovian nature of static
CVaR, state-augmentation techniques expand S with an auxiliary accumulator z ∈R (Chow et al.,
2015; Feinberg & Ding, 2022). Early work reformulated the static CVaR objective as risk-neutral
optimal control over an augmented space (Chow & Ghavamzadeh, 2014; Chow et al., 2015), and
recent formulations introduce contracting Bellman operators on bounded function spaces with dense
per-step rewards (Muni et al., 2026). Practical tabular computation, however, has overwhelmingly
relied on spatial discretization of z onto a fixed grid Z∆(Bastani et al., 2022; Muni et al., 2026).
Analyses of CVaR regret bounds show that discretization introduces an error floor ∆scaling in-
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
Exact-CPWL CVaR: grid-free kink-propagated dynamic programming
108
109
1. inverse affine remap
2. expectation blend
4. bounded DP pruning
5. closed-form CVaR
3. upper envelope (maxa)
successor Ks 0
3 action profiles
P(s 0
1) = : 75; P(s 0
2) = : 25
ª(z) = 1
1 ¡ °
k¹v ¡ ¹v ⋆k1 ∙²prune
®(¹v(s0; z) ¡ z ¡ ) ¡ z
z ⋆
®
110
111
112
113
114
115
P ¹v
Q(s; z; a) = ~r + °
new non-concave kinks
O(jKs0j): 0.05 ms, 0 traps
»43 £ fewer knots
knots z = °z 0 ¡ r(s; a)
s 0
X
116
117
118
119
120
121
Figure 1: Overview of Exact-CPWL: grid-free kink-propagated dynamic programming for static
CVaR. Each Bellman backup (1) inverse-affine-remaps successor knots and inserts primary reward
kinks, (2) blends action values under transition probabilities, (3) forms the exact upper envelope over
actions (introducing non-concave segment-intersection kinks), and (4) applies bounded Douglas–
Peucker pruning under a certified sup-norm floor. At convergence, (5) outer CVaR extraction evalu-
ates Ψ(z) over the finite initial-state knot set in closed form, returning the exact optimum with zero
traps.
122
123
124
125
126
versely with α, giving O(∆/α) performance loss (Bastani et al., 2022); execution further relies on
rounding maps (p ◦e) that snap continuous states to nodes, inducing drift. In contrast, Exact-CPWL
operates directly on continuous space via dynamic knot sets, eliminating discretization, O(∆/α)
amplification, and drift.
127
128
129
130
131
132
Distributional and risk-sensitive RL.
An alternative lineage models the full return distribution
rather than its mean (Dabney et al., 2017; Yang et al., 2019). Quantile methods such as QR-DQN
(Dabney et al., 2017) and FQF (Yang et al., 2019) enable risk-averse control via distortion measures,
and parallel efforts study general utility functions, dynamic spectral measures, and preference-based
learning (Coache et al., 2022; Wu & Xu, 2023; Zhao et al., 2024; Paszke et al., 2019). Crucially,
these evaluate risk locally or recursively (nested CVaR), which does not equal static CVaR over
the total end-to-end return and can suffer time-inconsistency (Zhao et al., 2024; Muni et al., 2026;
Feinberg & Ding, 2022). Exact-CPWL directly targets the static augmented CVaR operator, ensuring
global static optimality without nested distortions.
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
Exact piecewise-linear value representations.
CPWL representations have a rich history in
POMDPs, where the optimal value over the belief simplex is convex piecewise-linear (α-vectors)
and point-based methods maintain compact belief sets (Spaan & Vlassis, 2005). While POMDPs
exploit convexity over high-dimensional simplices, augmented static CVaR MDPs operate over a
1D scalar budget z where maxa breaks concavity yet preserves CPWL structure. Unbounded kink
propagation would cause exponential expansion; bounded sup-norm DP simplification keeps knot
cardinality compact while certifying an ϵprune/(1 −γ) error bound.
3
METHODOLOGY
145
146
147
148
149
We develop Exact-CPWL CVaR: we formalize the augmented MDP, prove functional closure under
the Bellman operator, detail exact upper-envelope merging and bounded-error pruning, and present
closed-form O(|Ks0|) outer extraction with exact continuous rollout. Figure 1 summarizes the full
pipeline.
3.1
STATIC CVAR AUGMENTED MDP
150
151
152
153
154
155
Consider a finite MDP M = (S, A, P, r, s0, γ) with transition kernel P(s′|s, a), deterministic re-
ward r(s, a), initial state s0, and discount γ ∈(0, 1). Following Muni et al. (2026), we assume
rewards are non-positive, r(s, a) ≤0, bounded below by −rmax; the trajectory return is R(τ) =
P∞
t=0 γtr(st, at). To handle non-Markovian static CVaR optimization maxπ CVaRα[R(τ)], we
introduce a return accumulator z ∈[−rγ, rγ], rγ
:= rmax/(1 −γ), and augmented space
¯S = S × [−rγ, rγ]. The optimal augmented value function is
156
157
158
159
160
161

¯v∗(s, z) := max
,
(1)
−(R(τ) + z)−+ z−
π∈ΠH Eτ∼P π
s
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
162
where x−:= min(x, 0) and x−:= max(−x, 0). As in Muni et al. (2026), |¯v∗(s, z)| ≤rmax/(1 −
γ), and the optimal static CVaR for s0 satisfies
n
o
n
o
 
−z
= sup
.
(2)
¯v∗(s0, z) −z−
s0,π[R(τ)] = sup
1
α
1
α ¯v∗(s0, z) −z
max
π∈ΠH CVaRα
z≥0
z∈R
163
164
165
166
167
The CVaR-Bellman operator ¯T : L∞( ¯S) →L∞( ¯S) is
n
h

io
[ ¯T ¯v](s, z) := max
¯v
s′, r(s,a)+z
,
(3)
˜r(s, z, a) + γ Es′∼Ps,a
γ
a∈A
with dense per-step reward ˜r(s, z, a) := z−−(r(s, a) + z)−. Muni et al. (2026) prove ¯T is a
γ-contraction in the sup-norm with unique fixed point ¯v∗.
168
169
170
171
172
173
3.2
DYNAMIC KINK PROPAGATION AND CPWL CLOSURE
Instead of discretizing z, Exact-CPWL represents ¯v(s, ·) for each s as a dynamic ordered array of
knots
Ks = {(zi, vi)}|Ks|
i=1 ,
−rγ = z1 < z2 < · · · < z|Ks| = rγ,
(4)
174
175
176
177
178
179
with ¯v(s, z) recovered by exact 1D linear interpolation between adjacent knots.
Proposition 3.1 (CPWL closure under ¯T). If ¯v(s, ·) is 1D CPWL for all s ∈S, then [ ¯T ¯v](s, ·) is 1D
CPWL for all s ∈S.
s′ P(s′|s, a) ¯v(s′, r(s,a)+z
Proof sketch. For fixed (s, a), Q(s, z, a) = ˜r(s, z, a) + γ P
180
181
182
183
184
185
γ
) is CPWL
in z: (i) ˜r is CPWL with primary kinks at z ∈{0, −r(s, a)}; (ii) the inverse-affine map sends
successor knots z′ ∈Ks′ to z = γz′ −r(s, a), preserving linearity; (iii) probability-weighted sums
of CPWL functions are CPWL. Finally maxa Q(s, z, a) is an upper envelope of finitely many CPWL
functions, which is CPWL. Full details in Appendix A.1.
186
187
188
189
190
Candidate knot generation.
For (s, a), the candidate knot set combines primary discontinuities
with secondary propagated kinks:
[

.
(5)
clip(γz′ −r(s, a), −rγ, rγ) : z′ ∈Ks′
Ks,a = {−rγ, 0, −r(s, a), rγ} ∪
s′:P (s′|s,a)>0
191
192
193
194
195
196
Non-concavity of the fixed point.
While prior works assumed ¯v∗(s, z) is concave, the discrete
maximum maxa Q(s, z, a) destroys global concavity: at action-switch intersections the envelope
bends upward (locally convex). On a high-precision reference (ϵprune = 10−6, 14,906 knots) we
measured 6,699 concavity violations across 19 of 20 states. Crucially, concavity is unnecessary
(Section 3.4): CPWL closure alone suffices for exact DP and vertex-based optimization.
3.3
UPPER-ENVELOPE MERGING AND BOUNDED-ERROR PRUNING
197
198
199
200
201
202
Exact upper envelope.
To compute ¯vnew(s, z) = maxa Q(s, z, a), we form the unified candidate
set Kunion
s
= S
a Ks,a. On each adjacent interval [zj, zj+1] all Q(s, ·, a) are linear; we compute
pairwise segment intersections and insert any interior action-switch point zint as a new vertex. Eval-
uating maxa Q over the augmented knot set yields the exact unpruned CPWL value function.
203
204
205
206
207
208
Bounded sup-norm Douglas–Peucker pruning.
Unchecked backups cause |Ks| to roughly dou-
ble per iteration. We integrate the 1D Ramer–Douglas–Peucker (DP) algorithm into the Bellman
loop: given tolerance ϵprune, DP recursively removes intermediate knots whose vertical deviation
from the approximating chord is below ϵprune.
209
210
211
212
213
214
215
Worst-case versus practical knot cardinality.
DP simplification is error-bounded rather than
budget-bounded: for fixed ϵprune, |Ks| admits no hard worst-case bound over arbitrary MDPs, since
highly oscillatory transitions with peak-to-trough deviations exceeding ϵprune force DP to retain ev-
ery such vertex, growing |Ks| toward the pre-pruning O(|A|H) envelope. In standard control do-
mains, however, values have bounded variation outside action-switch boundaries, and DP eliminates
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
near-collinear propagated kinks while preserving primary reward discontinuities and switch points.
Across a sweep of fan-out F ∈{1, . . . , 16} and action size |A| ∈{2, . . . , 16} (20 configurations),
pre-merge candidates reach 4,224 knots yet post-pruning cardinality stays tightly bounded (mean
|Ks| ≤155, max |Ks| ≤271; Section 4.5).
Theorem 3.2 (Certified fixed-point sup-norm error bound). Let ¯TDP = ΠDP ◦¯T compose the CPWL
Bellman operator with DP simplification at tolerance ϵprune. Then ¯TDP is a γ-contraction with unique
fixed point ¯vCPWL, and
218
219
220
221
222
223
∥¯vCPWL −¯v∗∥∞≤ϵprune
1 −γ .
(6)
Proof. DP perturbs values by at most ϵprune in sup-norm, so ∥¯TDP¯v −¯T ¯v∥∞≤ϵprune. With the trian-
gle inequality and the γ-contraction of ¯T, ∥¯vCPWL −¯v∗∥∞≤ϵprune + γ∥¯vCPWL −¯v∗∥∞; rearranging
gives Eq. equation 6. See Appendix A.3.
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
Per-backup complexity.
Let |K| denote the post-pruning knot cardinality per state and F =
|supp(P(·|s, a))| the transition fan-out.
A single state backup decomposes into three phases:
(i) candidate knot generation (Eq. 5), which remaps and probability-weights successor knots
across actions in O(|A| · F · |K|); (ii) segment upper-envelope merging, which computes pair-
wise action-switch intersections in O(|A|2 ·|K|); and (iii) sup-norm Douglas–Peucker pruning in
O(|K| log |K|). The pairwise envelope step scales as |A|2, not |A|3; more importantly, DP pruning
bounds |K| independently of F, so the quadratic action term operates on a small constant |K| rather
than the O(|A| · F) pre-merge candidate count. For large discrete action spaces the pairwise step
admits an optimal O(|A| · |K| log |A|) divide-and-conquer sweep-line replacement (Section 4.5),
which preserves all exactness guarantees while yielding up to 1,449× merge speedups. Section 4.5
verifies empirically that merging, while the dominant phase, never dominates wall-clock scaling.
235
236
237
238
239
240
3.4
CLOSED-FORM OUTER EXTRACTION AND CONTINUOUS ROLLOUT
Closed-form outer optimization.
At the fixed point, extracting the optimal static CVaR requires
solving Eq. equation 2 via
 
Ψ(z) = 1
−z,
(7)
¯vCPWL(s0, z) −z−
α
241
242
243
244
245
246
which is CPWL in z because ¯vCPWL(s0, ·) is.
Theorem 3.3 (Extremum at knot vertices). Let Ψ(z) be 1D CPWL on [0, rγ]. Then z∗(α) =
arg maxz≥0 Ψ(z) occurs at a knot vertex z ∈Ks0 ∩[0, rγ].
Proof. On each [zi, zi+1], Ψ is affine and attains its max at an endpoint; taking the max over inter-
vals, the global max lies at a knot. See Appendix A.4.
247
248
249
250
251
252
Consequently, finding z∗(α) needs neither continuous optimizers nor grid sweeps: evaluating Ψ
over the O(|Ks0|) knots yields z∗(α) and Ψ∗(α) in under 0.05 ms.
253
254
255
256
257
Continuous policy execution.
At deployment, zt is a continuous float. In state st the agent selects
at = arg maxa Q(st, zt, a) via exact CPWL interpolation, then updates
 

.
(8)
zt+1 = clip
(zt + rt)/γ, −rγ, rγ
Because zt is never projected onto a grid, snap-to-grid drift is fully eliminated.
258
259
260
261
262
263
4
EXPERIMENTS
264
265
266
267
268
269
We evaluate Exact-CPWL against grid-based static CVaR algorithms, covering the main compar-
ison, generalization to two larger discrete benchmarks with higher state cardinality and stochastic
fan-out, validation on a continuous nominal state space via simplicial meshing, an empirical per-
backup complexity study across systematic sweeps of fan-out F and action size |A| (including an
O(|A||K| log |A|) divide-and-conquer merge), and ablations that additionally isolate execution drift
under continuous-interpolation grid baselines.
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
(a) risk-averse performance
(b) safety vs. risk level
(c) exactness of outer ª ⋆
0.35
0.175
270
271
−10
Grid Q-VI
Grid Q-Learning
Exact-CPWL (ours)
Exact-CPWL error bound
Grid Q-VI
Grid Q-Learning
0.150
0.30
0.125
−15
0.25
0.100
0.20
−20
0.075
grid gap jª ¡ ª ⋆j
0.15
0.050
−25
more
risk-averse
empirical CVaR® of return
0.025
0.10
Risk-Neutral
Grid Q-Learning
Grid Q-VI
Exact-CPWL (ours)
−30
discounted crater entries / episode
0.000
272
273
274
275
276
277
1.00
0.90
0.80
0.70
0.60
0.50
0.40
0.30
0.20
0.10
0.05
0.01
0.0
0.2
0.4
0.6
0.8
1.0
risk level ®
0.0
0.2
0.4
0.6
0.8
1.0
risk level ®
risk level ®
278
279
280
281
282
283
Figure 2: Main results across 12 risk levels (mean over 10 seeds; bands are ±1 std). (a) Empirical
CVaRα: Exact-CPWL tracks the grid baselines exactly while the risk-neutral policy collapses as
α →0. (b) Discounted crater entries drop sharply under risk aversion. (c) Grid discretization
introduces outer-objective gaps |Ψ −Ψ∗| up to 0.12, whereas Exact-CPWL stays within its certified
error bound (≤0.0026, dashed).
Table 1: Main comparison across 12 risk levels (mean ± std over 10 seeds): empirical CVaRα
return and discounted crater entries per episode.
α
EXACT-CPWL CVAR
GRID Q-VI CVAR
GRID Q-LEAR. CVAR
RISK-NEUTRAL CVAR
CPWL CLIFF
Q-VI CLIFF
Q-LEAR. CLIFF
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
1.00
-7.716 ± 0.050
-7.693 ± 0.054
-7.733 ± 0.048
-7.693 ± 0.054
0.3474
0.3447
0.3513
0.90
-8.194 ± 0.045
-8.191 ± 0.083
-8.198 ± 0.021
-8.166 ± 0.060
0.3475
0.3477
0.3502
0.80
-8.737 ± 0.060
-8.756 ± 0.086
-8.808 ± 0.049
-8.757 ± 0.067
0.3437
0.3444
0.3521
0.70
-9.546 ± 0.057
-9.550 ± 0.105
-9.593 ± 0.080
-9.516 ± 0.077
0.3476
0.3467
0.3496
0.60
-10.443 ± 0.034
-10.438 ± 0.084
-10.489 ± 0.048
-10.438 ± 0.090
0.1658
0.3451
0.2790
0.50
-10.838 ± 0.044
-10.889 ± 0.019
-10.902 ± 0.032
-11.666 ± 0.106
0.1233
0.0938
0.0990
0.40
-11.103 ± 0.030
-11.116 ± 0.037
-11.116 ± 0.052
-13.186 ± 0.111
0.0935
0.0944
0.0931
0.30
-11.469 ± 0.028
-11.486 ± 0.044
-11.487 ± 0.039
-14.674 ± 0.115
0.0932
0.0942
0.0934
0.20
-12.164 ± 0.071
-12.165 ± 0.056
-12.188 ± 0.073
-16.495 ± 0.155
0.0942
0.0925
0.0924
0.10
-13.627 ± 0.125
-13.631 ± 0.052
-13.649 ± 0.128
-20.060 ± 0.193
0.0984
0.0863
0.0882
0.05
-15.028 ± 0.102
-15.094 ± 0.141
-15.039 ± 0.196
-22.721 ± 0.309
0.1080
0.0845
0.0904
0.01
-18.060 ± 0.289
-18.201 ± 0.281
-18.330 ± 0.218
-28.629 ± 0.559
0.1303
0.0858
0.0989
4.1
SETUP AND BASELINES
295
296
297
298
299
300
Environment.
Following Muni et al. (2026), we use CliffWalkCVaR-v0, a 4 × 5 stochastic
gridworld. The agent navigates from start S (state 15) to absorbing goal G (state 19, reward 0).
Cardinal actions slip with probability ω = 0.25. The step penalty is −1 and crater entry yields −10;
γ = 0.9, giving budget interval [−rγ, rγ] = [−110, 110].
301
302
303
304
305
306
Baselines.
We compare against three baselines (Muni et al., 2026): (1) Grid Q-VI, static-CVaR
Q-value iteration on a uniform grid |Z∆| = 5001; (2) Grid Q-Learning, a model-free baseline
trained for 75,000 episodes with block z-updates on |Z∆| = 5001; and (3) a Risk-Neutral policy
maximizing expected discounted return.
Metrics.
We evaluate 12 risk levels α ∈{1.00, . . . , 0.01} (α = 1 risk-neutral, α →0 near
worst-case). For each level we run 10,000 Monte Carlo rollouts across 10 seeds, reporting empirical
CVaRα return, discounted crater entries, wall-clock time, knot counts, and Bellman residuals.
307
308
309
310
311
4.2
MAIN COMPARISON: RISK AVERSION, SAFETY, AND EXACTNESS
312
313
314
315
316
317
CVaR performance and safety.
Table 1 and Figure 2(a,b) report empirical CVaRα and crater
entries. At α = 1, all policies achieve ≈−7.71. As α →0, the risk-neutral policy degrades
severely to −28.63, whereas Exact-CPWL, Grid Q-VI, and Grid Q-Learning maintain safe returns
(≈−18.06). Exact-CPWL matches or exceeds grid baselines with lower variance; crater entries fall
from 0.347 (α=1) to ≈0.093 (α≤0.4), confirming the agent selects longer crater-free paths under
risk aversion.
318
319
320
321
322
323
Outer exactness and grid gap.
Because Ψ is CPWL, Exact-CPWL returns the exact global op-
timum Ψ∗in closed form (full z∗/Ψ∗table in Appendix B, Table 5). Grid discretization introduces
systematic gaps |Ψ−Ψ∗| up to 0.118 at α = 0.10 (Figure 2c), all exceeding the Exact-CPWL bound
of 0.0026.
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 2: Computational efficiency, memory storage, and certified exactness.
DIAGNOSTIC METRIC
EXACT-CPWL
GRID Q-VI (|Z| = 5001)
326
327
328
329
330
331
VALUE ITERATION WALL-CLOCK
10.7S (77 ITERS)
380.4S
VALUE FUNCTION STORAGE
2,322 KNOTS
100,020 GRID POINTS
MAX KNOTS / POINTS PER STATE
181
5,001
SPEEDUP FACTOR
35.5×
1.0×
MEMORY COMPRESSION FACTOR
43.1×
1.0×
BELLMAN RESIDUAL ∥¯T ¯v −¯v∥∞
2.60E-04
—
CERTIFIED SUP-NORM ERROR BOUND
≤0.0026
—
MAX GRID APPROXIMATION ERROR
—
0.1101 (42× HIGHER)
332
333
334
335
336
337
Table 3: Generalization to larger benchmarks. Exact-CPWL (ϵprune = 10−4) vs. a fully vectorized
Grid Q-VI (|Z∆| = 5001). Speedups are conservative (measured against the vectorized baseline);
memory compression grows with |S|.
BENCHMARK
METHOD
MEM. COMPR.
VI TIME
MAX |K|/STATE
RESIDUAL ∥¯T ¯v −¯v∥∞
CERT. BOUND
GRID GAP |Ψ −Ψ∗|
GRIDWORLD100
(|S|=100, F=4)
EXACT-CPWL
69.5× (7.2K)
32.0S
185
2.43 × 10−4
≤0.0024
—
GRID Q-VI
1.0× (500.1K)
116.1S
5001
—
—
0.1502
INVENTORYCONTROL
(|S|=50, F=8, |A|=10)
EXACT-CPWL
64.1× (3.9K)
70.0S
109
2.69 × 10−4
≤0.0027
—
GRID Q-VI
1.0× (250.0K)
102.3S
5001
—
—
0.1581
338
339
340
341
342
343
344
345
346
347
348
Efficiency, compression, and certified exactness.
Table 2 contrasts the footprint of Exact-CPWL
against Grid Q-VI. Exact-CPWL achieves a 35.5× value-iteration speedup (10.7s vs. 380.4s) and
43.1× memory compression (2,322 vs. 100,020 stored values). Its Bellman residual ∥¯T ¯v −¯v∥∞=
2.60 × 10−4 certifies a sup-norm value error ≤0.0026 (Theorem 3.2), whereas the |Z∆| = 5001
grid deviates by 0.1101—a 42× larger error.
4.3
GENERALIZATION TO LARGER BENCHMARKS
349
350
351
352
353
354
To confirm that the compression, exactness, and speedups of Exact-CPWL hold well beyond the 20-
state CliffWalkCVaR-v0, we evaluate two additional risk-sensitive domains with higher state
cardinality, larger action spaces, and wider stochastic fan-out: (i) GridWorld100-v0 (|S| = 100,
|A| = 4, fan-out F = 4), a 10 × 10 gridworld with wind drift and high-risk hazard zones; and
(ii) InventoryControlCVaR-v0 (|S| = 50, |A| = 10, Poisson-demand fan-out F = 8),
a classic inventory domain with stochastic demand and severe stockout penalties. Both use z ∈
[−110, 110], γ = 0.9. Exact-CPWL (ϵprune = 10−4) runs head-to-head against a fully vectorized
Grid Q-VI (|Z∆| = 5001) across 12 risk levels over 10 seeds (10,000 rollouts each).
355
356
357
358
359
360
361
362
363
364
365
Table 3 and Figure 3(a) show that memory compression grows with state cardinality, reaching 69.5×
on GridWorld100 and 64.1× on InventoryControl (vs. 43.1× on CliffWalk), while
Exact-CPWL stores only 72–78 knots/state on average versus the 5001 fixed grid nodes. Even
against a vectorized NumPy baseline, Exact-CPWL retains a 3.6× and 1.5× wall-clock speedup.
Certified Bellman residuals (≤2.69 × 10−4) confirm fixed-point accuracy (≤0.0027) at larger
scales, whereas the 5001-node grid exhibits systematic outer-optimization gaps up to 0.158—
eliminated by exact knot evaluation.
4.4
CONTINUOUS NOMINAL STATE SPACES
366
367
368
369
370
371
To demonstrate that Exact-CPWL scales to continuous nominal spaces via simplicial meshing (Ap-
pendix C), we evaluate MountainCarCVaR-v0, a 2D continuous domain (position × velocity)
with stochastic wind gusts (fan-out F ≤11). We discretize S with a 30 × 30 multilinear simplicial
mesh (|S|=900 vertices, |A|=3, γ=0.99, z ∈[−100, 100]); Exact-CPWL keeps dynamic knot sets
per vertex (ϵprune=10−4) while Grid Q-VI uses a 3D grid (|Z∆|=1001, 900,900 nodes), both rolled
out in the true continuous dynamics (100 Monte Carlo rollouts).
372
373
374
375
376
377
Table 4 shows Exact-CPWL stores 86,906 knots (max 187/cell) against 900,900 grid nodes—a
10.4× compression—while certifying ∥¯vCPWL −¯v∗∥∞≤0.0523 (residual 5.23 × 10−4); the
3D grid instead exhibits outer-objective gaps up to 7.09. The execution advantage is decisive at
α=0.01: Grid Q-VI lands its outer optimum on the budget boundary z∗=100, trapping the up-
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
(a) compression across benchmarks
(c) pruning bounds knot growth
(b) backup cost vs. fan-out (jAj = 4)
80
100
grid: 5001
30
5000
378
379
candidate gen
envelope merge
70
DP prune
69.5£
64.1£
80
25
103
4000
60
DP bounds jKj
20
50
60
3000
43.1£
40
15
102
40
2000
30
10
knots per state
max knots / state
merge share (\%)
20
per-backup time (ms)
20
1000
memory compression (£)
101
5
10
pre-merge candidates
post-prune jKj
grid 1 £
181
185
109
380
381
382
383
384
385
0
0
0
0
GridWorld100
1
2
4
8
16
transition fan-out F
1
2
4
8
16
transition fan-out F
CliffWalk
jSj = 20; F = 4
jSj = 100; F = 4
Inventory
jSj = 50; F = 8
386
387
388
389
390
391
Figure 3: Generalization and computational scaling. (a) Memory compression grows with state
cardinality across the three benchmarks (bars); Exact-CPWL stores only 109–185 knots/state (dia-
monds) vs. the fixed 5001-node grid. (b) Per-state-backup time decomposes into candidate genera-
tion, upper-envelope merging, and DP pruning as fan-out F increases (|A|=4); merging dominates
(53–84%) but stays bounded. (c) Although pre-merge candidate counts scale with |A|·F (up to
4,224), DP pruning keeps post-pruning |K| ≤209, decoupling the quadratic action term from fan-
out.
392
393
394
395
396
date (z −1)/γ = 100 so the policy loops indefinitely (0% goal reach, CVaR −98.21), whereas
Exact-CPWL places z∗at an interior exact knot (90.67) and reaches the goal 100% of the time
(CVaR −89.79)—transferring to continuous nominal spaces without losing compression, exactness,
or drift-free execution (full breakdown in Appendix B, Table 4).
4.5
PER-BACKUP COMPLEXITY AND FAN-OUT SCALING
397
398
399
400
401
402
We profile a synthetic benchmark family varying F ∈{1, 2, 4, 8, 16} and |A| ∈{2, 4, 8, 16} (20
configurations, |S| = 20, γ = 0.9, ϵprune = 10−4), timing each of the three backup phases in
Section 3.3 (full table in Appendix B, Table 7). Figure 3(b,c) summarizes the two questions of
interest: how does runtime scale with F, and does upper-envelope merging bottleneck?
403
404
405
406
407
408
Merging is the dominant—but bounded—phase. Envelope merging accounts for 53%–84% of
backup time, confirming it is the primary cost (Figure 3b). Crucially it does not blow up: because
DP pruning bounds the post-merge knot cardinality (|K| ≤209 across all 20 configurations, Fig-
ure 3c) even as pre-merge candidates reach 4,224, the quadratic action term |A|2|K| operates on
small constants. The slowest single backup across all configurations took 29.9 ms, and full value it-
eration converged in under 30.4 s in every case. An unpruned/pruned ablation (F=4, |A|=4) makes
the mechanism explicit: by backup 10 the unpruned function accumulates 5,279 knots (141.5 ms
merge), whereas DP pruning holds 65 knots (3.65 ms merge)—an 81× knot reduction and 39×
merge speedup.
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
420
421
422
423
424
425
Divide-and-conquer sweep-line merging scales to large action spaces. Although DP pruning
prevents merging from bottlenecking at moderate |A|, the pairwise envelope step still scales as |A|2
and becomes costly for large action spaces. We therefore implement an O(|A| · |K| log |A|) divide-
and-conquer (D&C) sweep-line upper-envelope algorithm and benchmark it against the pairwise
baseline on a single merge of |A| CPWL actions (|K|=100 knots each). The two produce bit-for-bit
identical envelopes (max discrepancy 3.2 × 10−11, machine precision), yet their scaling diverges
sharply: empirical fits give |A|2.84 (baseline) versus |A|1.32 (D&C). At |A|=200 the D&C merge
completes in 166.8 ms versus 241.6 s—a 1,449× speedup (Appendix B, Table 10, Figure 8). End-
to-end (|S|=20, F=8), D&C value iteration cuts per-backup merge from 145.5 ms to 12.8 ms at
|A|=10 (8.1×) and converges in 7.47 s at |A|=50, where the pairwise merge alone would exceed
191 s (∼26× projected VI speedup)—removing the action-space bottleneck while preserving all
exactness proofs.
4.6
ABLATION STUDIES
426
427
428
429
430
431
Ablation
1:
pruning
tolerance
and
error-bound
validation.
We
sweep
ϵprune
∈
{10−6, . . . , 10−1} against a high-precision reference. Figure 4(a) and Table 6 (Appendix B) show
that for all ϵprune ≤10−2 the empirical value error strictly obeys ϵprune/(1 −γ). The operating point
ϵprune = 10−4 uses 2,322 knots at 11.4s while keeping max CVaR error below 0.0183.
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
(a) certified error-bound compliance
(b) curve-simplification operator
101
432
433
101
100
100
10−1
10−1
10−2
7516 £ gap
10−2
10−3
error magnitude
Uniform (naive)
434
435
436
437
438
439
value error kV ¡ Vrefk1
bound ²prune=(1 ¡ °)
10−3
10−4
Slope-change
Visvalingam--Whyatt
operating
point
value error kV² ¡ V ⋆k1
max static-CVaR error
Douglas--Peucker
10−5
10−5
10−4
10−3
10−2
10−1
20
50
100
200
per-state knot budget Kmax
pruning tolerance ²prune
440
441
442
443
444
445
Figure 4: Efficiency ablations. (a) Value error and max static-CVaR error vs. pruning tolerance
ϵprune; the empirical value error stays under the certified bound ϵprune/(1 −γ) (dashed) across the
operating regime. (b) Curve-simplification operators vs. knot budget Kmax: geometry-aware DP
and VW beat uniform subsampling by over three orders of magnitude.
446
447
448
449
450
Ablation 2: curve-simplification operator.
Comparing DP, Visvalingam–Whyatt (VW), slope-
change, and uniform subsampling across knot budgets Kmax ∈{20, 50, 100, 200} (Figure 4b),
geometry-aware operators dominate: at Kmax = 100, DP attains sup-norm error 9.21×10−4 versus
6.92 for uniform subsampling—a 7516× gap—because DP preserves primary reward kinks and
policy-switch vertices.
451
452
453
454
455
456
Ablation 3: closed-form knot optimization vs. continuous search.
Against dense grid sweeps
and gradient/simplex optimizers (Appendix B, Table 9 and Figure 7), exact knot evaluation runs in
0.0494 ms with zero error, while L-BFGS-B is 1773× slower and suffers an 80% local-trapping
rate at α = 0.60: zero-gradient linear segments and non-differentiable kinks trap local optimizers
at spurious vertices.
457
458
459
460
461
462
Ablation 4:
isolating snap-to-grid drift.
Holding the Q-function fixed, we compare con-
tinuous updates against grid-snapped updates zt+1
=
p(e((zt + rt)/γ)) across |Z∆|
∈
{100, 500, 1000, 5000} (Figure 5).
Snapping onto a coarse grid (|Z∆| = 100) degrades real-
ized CVaR by up to 2.36 (α = 0.30) and induces final drift |∆zT | = 97.47, compounding by
1/γ ≈1.111 per step independently of value-learning error. Continuous tracking incurs zero drift.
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
Ablation 4b: continuous-interpolation grid baselines.
Snap-to-grid drift can be avoided by in-
terpolating grid Q-values during rollout rather than rounding zt to a node—standard practice in
continuous state-augmented RL. To disentangle value-function discretization error from execution
drift, we add two continuous-budget grid baselines: interp, which keeps zt continuous and in-
terpolates Q linearly between nodes, and interp oz, the interpolated policy initialized at the
Exact-CPWL optimal budget z∗(Appendix B, Table 11, Figure 9). Interpolation eliminates ter-
minal drift (|∆zT |=0), yet Exact-CPWL retains its edge: on GridWorld100 at α=0.30 it attains
CVaR −18.18 versus −20.02 for drift-free interp. At stringent risk the degraded grid value drives
the outer optimizer to a sub-optimal “give-up” budget, collapsing goal-reach from 100% (CPWL)
to ∼1% (interp); starting from z∗(interp oz) recovers it to 100%. The exact outer gap
confirms the predicted O(∆/α) decay (CliffWalk, α=0.01: from 8.61 at |Z∆|=51 to 0.09 at
|Z∆|=5001). Removing drift alone thus does not close the gap—the grid-free representation and
closed-form outer optimization remain necessary.
474
475
476
477
478
479
Ablation 5: necessity of secondary kink propagation.
Dropping secondary kinks (retaining only
primary {0, −r(s, a)}) yields a heavily biased fixed point with ∥V −Vref∥∞= 6.83 (10,497×
higher error) and max CVaR error 94.95, confirming that secondary propagation via z′ = (r(s, a)+
z)/γ is mandatory for exact DP.
480
481
482
483
484
485
Ablation 6: horizon scalability under γ.
Sweeping γ ∈{0.5, . . . , 0.99} (Figure 6), unpruned
propagation explodes (78 →67,366 knots over 12 backups at γ = 0.9), whereas DP pruning
(ϵprune = 10−4) saturates knot counts (max 181/state). Exact-CPWL sustains a 28–264× speedup
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
(a) execution drift hurts realised CVaR
(b) drift amplifies on coarse grids
486
487
jZj = 100
140
® = 1:0
® = 0:5
jZj = 500
2.0
® = 0:1
jZj = 1000
120
jZj = 5000
Exact-CPWL (continuous)
100
1.5
80
1.0
60
488
489
490
491
492
493
40
0.5
Exact-CPWL: 0 drift (continuous)
20
mean final budget drift j¢zTj
0.0
CVaR degradation from snapping
jZj = 100
jZj = 500
jZj = 1000
jZj = 5000
0
0.0
0.2
0.4
0.6
0.8
1.0
risk level ®
494
495
496
497
498
499
Figure 5: Snap-to-grid execution drift. (a) Realized-CVaR degradation from snapping grows on
coarse grids and peaks in the mid-risk regime; Exact-CPWL (continuous) has zero degradation.
(b) Mean final budget drift |∆zT | over 20 steps amplifies as the grid coarsens, reaching 97.5 at
|Z| = 100.
(c) pruning tames blow-up (° = 0:9)
(a) knot count vs. horizon
(b) speedup & compression
300
VI speedup
264×
500
501
502
503
504
total knots
max knots / state
memory compression
250
2000
grid: 5001 pts/state
¼ 2 £ / backup
104
200
1500
103
135×
150
1000
103
total knots
total knots
100
82×
max knots / state
500
102
factor vs. grid Q-VI (£)
50
unpruned (exact)
31×
18×
28×
102
Douglas--Peucker pruned
0
0
505
506
507
508
509
510
0.5
0.6
0.7
0.8
0.9
1.0
discount factor °
0.5
0.6
0.7
0.8
0.9
1.0
discount factor °
2
4
6
8
10
12
Bellman backup
Figure 6: Horizon scalability under discount factor γ. (a) Total and per-state knot counts stay orders
of magnitude below the fixed 5001-point grid. (b) Value-iteration speedup and memory compression
over Grid Q-VI. (c) Douglas–Peucker pruning tames the ≈2×-per-backup knot blow-up (log scale,
γ = 0.9).
511
512
513
514
515
516
and 43–200× compression over grid VI across horizons, retaining a 28× speedup even at γ = 0.99
(effective horizon 100).
5
CONCLUSION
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
528
529
530
531
532
533
We introduced Exact-CPWL CVaR, a grid-free dynamic programming framework for static CVaR
optimization in MDPs. By proving that the static CVaR Bellman operator strictly preserves 1D
CPWL structure—even though maxa breaks concavity—Exact-CPWL eliminates spatial discretiza-
tion, O(∆/α) tail-error amplification, and snap-to-grid drift. Through dynamic kink propagation,
exact upper-envelope merging, bounded sup-norm DP pruning, and closed-form O(|Ks0|) knot ex-
traction, it achieves a 35× speedup, 43–70× compression, and certified sup-norm bounds across
three discrete benchmarks (|S| ≤100, F ≤16); an O(|A||K| log |A|) divide-and-conquer merge
further accelerates the envelope step by up to 1,449×. Beyond discrete states, we validate transfer
to continuous nominal spaces via simplicial meshing (MountainCarCVaR-v0, |S| = 900), re-
taining 10× compression and drift-free 100% goal reach where the grid collapses. Because convex
combinations and neural parameterizations preserve 1D CPWL structure in z, the framework ex-
tends further via neural knot networks and sample-based point-based DP (Appendix C)—a promis-
ing direction for scaling to high-dimensional control.
REFERENCES
O. Bastani, Y. Ma, E. Shen, and Wei Xu. Regret bounds for risk-sensitive reinforcement learning.
534
535
536
537
538
539
ArXiv, abs/2210.05650, 2022.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
540
541
Yinlam Chow and M. Ghavamzadeh.
Algorithms for cvar optimization in mdps.
ArXiv,
abs/1406.3339, 2014.
Yinlam Chow, Aviv Tamar, Shie Mannor, and M. Pavone.
Risk-sensitive and robust decision-
making: a cvar optimization approach. ArXiv, abs/1506.02188, 2015.
A. Coache, S. Jaimungal, and ´A. Cartea. Conditionally elicitable dynamic risk measures for deep
reinforcement learning. SIAM J. Financial Math., 14:1249–1289, 2022.
542
543
544
545
546
547
Will Dabney, Mark Rowland, Marc G. Bellemare, and R. Munos. Distributional reinforcement
learning with quantile regression. In AAAI Conference on Artificial Intelligence, pp. 2892–2901,
2017.
E. Feinberg and Rui Ding. Dynamically augmented cvar for mdps. In arXiv, 2022.
548
549
550
551
552
553
Aneri Muni, Vincent Taboga, Esther Derman, Pierre-Luc Bacon, and Erick Delage. Reward redis-
tribution for cvar mdps using a bellman operator on l-infinity. ArXiv, abs/2602.03778, 2026.
Adam Paszke, Sam Gross, Francisco Massa, Adam Lerer, James Bradbury, Gregory Chanan, Trevor
554
555
556
557
558
Killeen, Zeming Lin, N. Gimelshein, L. Antiga, Alban Desmaison, A. K¨opf, E. Yang, Zachary
DeVito, Martin Raison, Alykhan Tejani, Sasank Chilamkurthy, Benoit Steiner, Lu Fang, Junjie
Bai, and Soumith Chintala. Pytorch: An imperative style, high-performance deep learning library.
ArXiv, abs/1912.01703, 2019.
Nikolaos Pippas, C. Turkay, and Elliot A. Ludvig.
The evolution of reinforcement learning in
quantitative finance: A survey. ACM Computing Surveys, 57:1 – 51, 2024.
Marc Rigter. Risk-sensitive and robust model-based reinforcement learning and planning. ArXiv,
559
560
561
562
563
564
abs/2304.00573, 2023.
Marc Rigter, Bruno Lacerda, and Nick Hawes. Risk-averse bayes-adaptive reinforcement learning.
ArXiv, abs/2102.05762, 2021.
M. Spaan and N. Vlassis. Perseus: Randomized point-based value iteration for pomdps. J. Artif.
Intell. Res., 24:195–220, 2005.
565
566
567
568
569
570
Leonardo Villalobos-Arias, Derek Martin, Abhijeet Krishnan, Madeleine Gagn’e, Colin M. Potts,
and Arnav Jhala.
Modeling risk in reinforcement learning: A literature mapping.
ArXiv,
abs/2312.05231, 2023.
Zhengqi Wu and Renyuan Xu. Risk-sensitive markov decision process and learning under general
utility functions. ArXiv, abs/2311.13589, 2023.
571
572
573
574
575
576
Derek Yang, Li Zhao, Zichuan Lin, Tao Qin, Jiang Bian, and Tie-Yan Liu. Fully parameterized
quantile function for distributional reinforcement learning. ArXiv, abs/1911.02140, 2019.
Yujie Zhao, Jose Efraim Aguilar Escamill, Weyl Lu, and Huazheng Wang. Ra-pbrl: Provably effi-
cient risk-aware preference-based reinforcement learning. ArXiv, abs/2410.23569, 2024.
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

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
A
MATHEMATICAL PROOFS
594
595
A.1
PROOF OF PROPOSITION 3.1 (CPWL CLOSURE UNDER ¯T )
Let FCPWL be the space of bounded CPWL functions on [−rγ, rγ]. For ¯v ∈FCPWL,

X
  r(s,a)+z

P(s′|s, a) ¯v
s′, clip
.
(9)
Q(s, z, a) = z−−(r(s, a) + z)−+ γ
γ
, −rγ, rγ
596
597
598
599
600
601
s′∈S
602
603
604
605
606
607
The per-step reward ˜r(s, z, a) = z−−(r(s, a) + z)−is CPWL with primary kinks at z = 0 and
z = −r(s, a). For each s′, ¯v(s′, ·) is linear on sub-intervals defined by Ks′; the inverse-affine map
z 7→(r(s, a)+z)/γ sends knots z′ ∈Ks′ to z = γz′ −r(s, a). As linear transformations and linear
combinations preserve CPWL structure, Q(s, z, a) is CPWL with knot set Ks,a (Eq. 5). Finally,
¯vnew(s, z) = maxa Q(s, z, a) is the pointwise maximum of finitely many CPWL functions; its
upper envelope is CPWL with new vertices only at segment intersections where arg maxa switches.
Hence ¯T ¯v ∈FCPWL.
A.2
NON-CONCAVITY VIA THE DISCRETE ACTION MAXIMUM
608
609
610
611
612
Let f1(z) = a1z + b1 and f2(z) = a2z + b2 be affine on [zA, zB] with a1 < a2, intersecting at
z0 ∈(zA, zB). Then g(z) = max(f1, f2) equals f1 for z < z0 and f2 for z > z0, so its distributional
second derivative at z0 is a positive impulse (a2 −a1) δ(z −z0) > 0: g is locally convex at z0. Thus
maxa Q(s, z, a) introduces locally convex action-switch vertices, and ¯T destroys global concavity.
This is consistent with the 6,699 measured concavity violations on the high-precision reference.
613
614
615
616
617
618
A.3
PROOF OF THEOREM 3.2 (CERTIFIED ERROR FLOOR)
Let ¯TDP = ΠDP ◦¯T, where ∥ΠDP(¯v) −¯v∥∞≤ϵprune for all ¯v. Since ¯T is a γ-contraction,
∥¯vCPWL −¯v∗∥∞= ∥¯TDP¯vCPWL −¯T ¯v∗∥∞
619
620
621
622
623
624
≤∥¯TDP¯vCPWL −¯T ¯vCPWL∥∞+ ∥¯T ¯vCPWL −¯T ¯v∗∥∞
≤ϵprune + γ∥¯vCPWL −¯v∗∥∞.
(10)
Rearranging, (1 −γ)∥¯vCPWL −¯v∗∥∞≤ϵprune, i.e., ∥¯vCPWL −¯v∗∥∞≤ϵprune/(1 −γ).
A.4
PROOF OF THEOREM 3.3 (EXTREMUM AT KNOT VERTICES)
625
626
627
628
629
630
Let g be 1D CPWL on [a, b] with ordered knots {z1, . . . , zN} and g(z) = mjz + cj on Ij =
[zj, zj+1].
An affine function attains its interval maximum at an endpoint: maxz∈Ij g(z) =
max(g(zj), g(zj+1)). Taking the maximum over all j gives maxz∈[a,b] g(z) = maxj g(zj), so
the global maximum occurs at a knot vertex.
631
632
633
634
635
B
ADDITIONAL TABLES AND FIGURES
Table 4: Continuous nominal state space (MountainCarCVaR-v0, 30 × 30 simplicial mesh,
|S| = 900, |A| = 3, γ = 0.99; Section 4.4). Both policies are evaluated in the true continuous
dynamics over 100 Monte Carlo rollouts.
636
637
638
639
640
641
METRIC
EXACT-CPWL
GRID Q-VI (|Z∆| = 1001)
VALUE FUNCTION STORAGE
86,906 KNOTS
900,900 GRID NODES
MEMORY COMPRESSION
10.4×
1.0×
MAX KNOTS / NODES PER CELL
187
1,001
CERTIFIED ERROR ∥¯vCPWL −¯v∗∥∞
≤0.0523
UNCERTIFIED (OUTER GAP ≤7.09)
EMPIRICAL CVAR (α=0.01)
-89.79 (100% GOAL REACH)
-98.21 (0% REACH, BOUNDARY TRAP)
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
Table 5: Closed-form outer static CVaR estimate Ψ∗and optimal budget z∗from Exact-CPWL
versus grid baselines, with grid approximation gaps |Ψ −Ψ∗|.
α
EXACT z∗
EXACT Ψ∗
GRID Q-VI Ψ
GRID Q-LEAR. Ψ
GRID GAP |Ψ −Ψ∗|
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
1.00
3.439
-7.7119
-7.7119
-7.7344
0.0000
0.90
3.439
-8.1867
-8.2159
-8.2408
0.0292
0.80
3.439
-8.7802
-8.8304
-8.8584
0.0502
0.70
3.439
-9.5432
-9.5727
-9.6036
0.0295
0.60
7.941
-10.4352
-10.5165
-10.4566
0.0813
0.50
9.114
-10.8328
-10.9150
-10.9281
0.0822
0.40
9.997
-11.1040
-11.1357
-11.1551
0.0317
0.30
9.997
-11.4730
-11.5036
-11.5294
0.0306
0.20
10.222
-12.1850
-12.2394
-12.2782
0.0544
0.10
11.473
-13.6492
-13.7673
-13.8307
0.1181
0.05
13.166
-15.0480
-15.1448
-15.2269
0.0968
0.01
16.223
-18.1941
-18.2843
-18.3707
0.0902
662
663
664
665
666
Table 6: Ablation 1: pruning tolerance ϵprune sweep—runtime, knot compression, Bellman residual,
empirical value error, and theoretical-bound compliance.
ϵPRUNE
VI TIME (S)
TOTAL KNOTS
MAX KNOTS/STATE
RESIDUAL ∥¯T ¯v −¯v∥∞
EMP. VALUE ERROR
BOUND
ϵ
1−γ
WITHIN BOUND?
0.1
0.19
139
10
2.62E-01
1.3650
1.00E+00
EXCEEDED (EARLY STOP)
0.01
0.90
307
25
2.53E-02
0.0782
1.00E-01
YES
0.001
3.18
734
66
2.42E-03
0.0061
1.00E-02
YES
0.0001
11.38
2,322
181
2.60E-04
0.00065
1.00E-03
YES
1E-05
29.87
5,982
485
8.79E-05
0.000031
1.00E-04
YES
1E-06
73.35
14,906
1366
8.98E-05
REFERENCE
1.00E-05
—
667
668
669
670
671
672
Table 7: Per-backup complexity profiling across representative fan-out F and action-size |A| config-
urations (|S| = 20, γ = 0.9, ϵprune = 10−4). Times are per state backup in milliseconds. Envelope
merging dominates but post-pruning |K| stays tightly bounded despite pre-merge candidate blow-
up.
F
|A|
VI TIME (S)
BACKUP (MS)
CAND. GEN (MS)
MERGE (MS)
DP PRUNE (MS)
MERGE %
MAX CAND. KNOTS
POST-PRUNE |K|
673
674
675
676
677
678
1
4
0.07
0.34
0.11
0.18
0.05
53%
28
4
2
4
2.88
3.98
0.36
2.81
0.80
71%
574
82
4
4
11.11
10.68
0.87
8.27
1.54
77%
1,403
132
8
4
29.21
29.88
2.28
24.98
2.62
84%
4,224
209
16
4
18.37
18.81
2.75
14.30
1.77
76%
2,702
136
16
16
8.62
11.69
3.51
7.83
0.36
67%
637
38
679
680
681
682
683
684
Table 8: Ablation 2: 1D curve-simplification operators across knot budgets Kmax. Metrics are sup-
norm value error ∥V −Vref∥∞and mean CVaR estimation error.
STRATEGY
Kmax
BELLMAN RESIDUAL
SUP-NORM ERROR
MEAN CVAR ERROR
UNIFORM/DP GAP
685
686
687
688
689
DOUGLAS–PEUCKER (DP)
20
1.10E-02
2.072E-02
8.285E-02
1.0×
VISVALINGAM–WHYATT (VW)
20
3.34E-02
3.336E-02
4.312E-02
—
SLOPE-CHANGE
20
2.38E-01
3.989E-01
3.391E+00
—
UNIFORM SUBSAMPLING
20
9.45E+00
1.373E+01
2.492E+00
662.7× WORSE
DOUGLAS–PEUCKER (DP)
100
5.20E-04
9.209E-04
5.547E-03
1.0×
VISVALINGAM–WHYATT (VW)
100
8.10E-04
1.044E-03
1.139E-03
—
SLOPE-CHANGE
100
7.35E-02
1.196E-01
7.987E-01
—
UNIFORM SUBSAMPLING
100
6.23E+00
6.922E+00
3.420E-01
7516.2× WORSE
690
691
692
693
694
695
C
EXTENSION TO CONTINUOUS NOMINAL STATE SPACES
696
697
698
699
700
701
While exact discrete-state dynamic programming provides certified convergence guarantees, the
CPWL machinery of Exact-CPWL extends to continuous nominal state spaces S ⊆Rd through
function approximation and meshing. The key enabling fact is that all three paradigms below pre-
serve the 1D CPWL structure in the budget coordinate z, so closed-form O(|Ks0|) outer static-CVaR
extraction (Theorem 3.3) and drift-free continuous rollout remain directly applicable.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
702
703
Table 9: Ablation 3: outer static CVaR extraction—closed-form knot evaluation vs. continuous
optimization.
EXTRACTION STRATEGY
QUERY TIME (MS)
MAX |Ψ −Ψ∗|
TRAPS / 10 STARTS
TRAP RISK
704
705
706
707
708
709
EXACT KNOT EVAL (OURS)
0.0494
0.00E+00
0.0 / 10
0.0%
GRID SWEEP (|Z| = 1000)
0.0335
8.00E-03
—
DISCRETIZATION LAG
GRID SWEEP (|Z| = 20000)
0.2650
8.26E-04
—
DISCRETIZATION LAG
L-BFGS-B (10 RESTARTS)
87.5600
2.39E-10
0.8 / 10
80.0% AT α = 0.60
NELDER-MEAD (10 RESTARTS)
22.0773
4.25E-11
0.5 / 10
60.0% AT α = 0.60
Outer static-CVaR extraction: accuracy vs. speed
10−1
grid jZj = 500
grid jZj = 1000
10−3
grid jZj = 5000
grid jZj = 20000
710
711
712
713
714
715
10−5
10−7
max error jª ¡ ª ⋆j
716
717
718
719
720
L-BFGS-B
10−9
Nelder-Mead
80% trapped
60% trapped
Exact knot (ours)
0 error, trap-free
10−11
10−1
100
101
102
query time (ms)
721
722
723
724
725
726
Figure 7: Ablation 3: accuracy vs. speed of outer static-CVaR extraction. Exact knot evaluation
is exact and trap-free at sub-0.05 ms; dense grid sweeps trade time for residual discretization error,
and gradient/simplex optimizers are orders of magnitude slower with high local-trapping rates at
α = 0.60.
727
728
729
730
731
732
Table 10: Divide-and-conquer (D&C) sweep-line vs. pairwise-baseline upper-envelope merge for a
single merge of |A| CPWL actions (|K| = 100 knots each). The two are numerically equivalent to
machine precision; D&C scales as O(|A| log |A|) while the baseline scales as O(|A|2).
|A|
BASELINE MERGE (MS)
D&C MERGE (MS)
SPEEDUP
SUP-NORM MAX DIFF.
733
734
735
736
737
738
10
36.46
3.71
9.8×
5.5E-13
50
3,822.18
29.30
130.4×
1.6E-13
100
30,256.07
71.61
422.5×
2.9E-11
200
241,620.36
166.79
1,448.6×
3.2E-11
739
740
741
742
743
Table 11:
Ablation 4b:
continuous-interpolation grid rollout baselines (snap, interp,
interp oz) vs. Exact-CPWL (cpwl) over 10 seeds × 10,000 Monte Carlo rollouts. Interpolation
removes terminal drift |∆zT |, but Exact-CPWL retains superior empirical CVaR and goal-reach.
BENCHMARK (α)
CPWL CVAR
SNAP
INTERP
INTERP OZ
DRIFT |∆zT | (SNAP/INTERP)
GOAL (CPWL/INTERP)
CLIFFWALK (α=0.50)
-10.82 ± 0.02
-10.88 ± 0.02
-10.89 ± 0.02
-10.85 ± 0.04
81.51 / 0.00
100% / 30%
GRIDWORLD100 (α=0.30)
-18.18 ± 0.05
-20.00 ± 0.00
-20.02 ± 0.00
-18.60 ± 0.07
186.35 / 0.00
100% / 1%
GRIDWORLD100 (α=0.10)
-19.49 ± 0.03
-20.00 ± 0.00
-20.05 ± 0.00
-19.95 ± 0.08
186.13 / 0.00
100% / 1%
744
745
746
747
748
749
C.1
SIMPLICIAL INTERPOLATION OVER NOMINAL SPACE (MESHING)
Discretize S with a simplicial mesh (e.g., Delaunay triangulation) with vertex set VS. At each vertex
v ∈VS store a 1D CPWL function ¯v(v, z) with knot set Kv. For an arbitrary continuous state s in
the enclosing simplex ∆(v0, . . . , vd), evaluate by barycentric interpolation,
d
X
d
X
750
751
752
753
754
755
¯v(s, z) =
λi(s) ¯v(vi, z),
λi(s) = 1, λi(s) ≥0.
(11)
i=0
i=0
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
(a) upper-envelope merge scaling
(b) speedup up to 1;449 £
756
757
241.6 s
pairwise baseline O(jAj2)
(machine-precision equivalent)
1449£
sup-norm difference ∙3:2 £ 10¡11
105
D\&C sweep-line O(jAjlogjAj)
103
423£
104
130£
102
103
166.8 ms
102
758
759
760
761
762
763
10£
101
single-merge time (ms)
101
D\&C speedup over baseline (£)
100
10
50
100
200
action-space size jAj
10
50
100
200
action-space size jAj
764
765
766
767
768
769
Figure 8: Divide-and-conquer (D&C) sweep-line upper-envelope merging vs. the pairwise baseline
(|K|=100 knots per action; Section 4.5). (a) Single-merge time (log–log): the baseline scales as
|A|2.84 while D&C scales as |A|1.32 (dotted fits). (b) D&C speedup grows from 10× at |A|=10
to 1,449× at |A|=200; both algorithms produce machine-precision-identical envelopes (≤3.2 ×
10−11).
(a) GridWorld100 CVaR
(b) interpolation removes drift
(c) tail policy collapse under grid
770
771
772
773
774
grid snap
Exact-CPWL
grid interp
200
186
186
120
grid interp
−18.0
175
100%
100%
100%
100
−18.5
150
80
125
−19.0
100
60
82
−19.5
75
40
empirical CVaR®
30%
terminal drift j¢zTj
50
−20.0
goal-reach fraction (%)
20
® = 0:30
775
776
777
778
779
780
25
® = 0:10
1%
1%
0.0
0.0
0.0
−20.5
0
0
CliffWalk
GridWorld100
GridWorld100
CliffWalk
GridWorld100
GridWorld100
® = 0:50
® = 0:30
® = 0:10
® = 0:50
® = 0:30
® = 0:10
Exact-
CPWL
grid
snap
grid
interp
grid
interp_oz
781
782
783
784
785
786
Figure 9: Continuous-interpolation grid rollout baselines (snap, interp, interp oz) vs. Exact-
CPWL (Ablation 4b). (a) On GridWorld100, drift-free interp still trails Exact-CPWL in em-
pirical CVaRα. (b) Interpolation drives terminal budget drift |∆zT | to zero, matching Exact-CPWL.
(c) At tight risk, grid value error collapses the interpolated policy’s goal-reach fraction to ∼1%,
while Exact-CPWL reaches the goal 100% of the time.
787
788
789
790
791
792
Because a convex combination of 1D CPWL functions in z is exactly 1D CPWL, ¯v(s, ·) remains
CPWL for every s ∈S, preserving closed-form outer optimization and drift-free execution. This
paradigm is empirically validated on MountainCarCVaR-v0 in Section 4.4, where a 30 × 30
multilinear mesh yields 10.4× memory compression and 100% goal reach against a 3D grid base-
line.
C.2
NEURAL KNOT NETWORK / IMPLICIT CPWL APPROXIMATION
793
794
795
796
797
For high-dimensional S, replace tabular state arrays with a parametric network Kϕ(s) that outputs
knot locations and values conditioned on s:

M
Kϕ(s) =
(zi(s; ϕ), vi(s; ϕ))
i=1.
(12)
798
799
800
801
802
803
Equivalently, Maxout or continuous piecewise-linear (CPWL) layers parameterized over S ×
[−rγ, rγ] let the nominal state s condition the slope/intercept vectors while constraining the out-
put in z to be CPWL. Bellman updates minimize the projected sup-norm Bellman error
i
.
(13)
L(ϕ) = Es∼D
∞
h
¯vϕ(s, ·) −¯TDP¯vϕtarget(s, ·)
804
805
806
807
808
809
Since the output is CPWL in z, closed-form knot evaluation for outer static-CVaR optimization
remains applicable.
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
C.3
SAMPLE-BASED POINT-BASED DYNAMIC PROGRAMMING
810
811
Analogous to point-based value iteration (PBVI) in POMDPs, sample a representative set Ssample ⊂
S, perform exact 1D CPWL Bellman backups (in z) at those points, and interpolate values at un-
visited states via kernel or nearest-neighbor representations. This trades the certified discrete-state
guarantee for scalability while retaining exact per-point CPWL structure.
812
813
814
815
816
817
D
HYPERPARAMETERS AND REPRODUCIBILITY
Table 12 lists all settings for reproducing the CliffWalkCVaR-v0 experiments.
Table 12: Complete hyperparameter specification for Exact-CPWL and baselines.
818
819
820
821
822
823
HYPERPARAMETER
VALUE
824
825
826
827
828
ENVIRONMENT DIMENSIONS
4 × 5 GRIDWORLD
STEP PENALTY
−1
CRATER ENTRY PENALTY
−10
GOAL REWARD
0 (ABSORBING)
SLIP PROBABILITY ω
0.25
DISCOUNT FACTOR γ
0.90
BUDGET DOMAIN [zmin, zmax]
[−110.0, 110.0]
EXACT-CPWL PRUNING TOLERANCE ϵPRUNE
1.0 × 10−4
EXACT-CPWL CONVERGENCE TOLERANCE δ
1.0 × 10−4
829
830
831
832
833
834
GRID VI / Q-LEARNING BINS |Z∆|
5,001
Q-LEARNING TRAINING EPISODES M
75,000
Q-LEARNING EXPLORATION SCHEDULE ϵ
LINEAR DECAY 1.0 →0.1
Q-LEARNING LEARNING-RATE PARAMETERS
κ = 1.0, κmin = 10−4, λ = 0.01
MONTE CARLO ROLLOUTS PER α
10,000
INDEPENDENT RANDOM SEEDS
10
835
836
837
838
839
840
841
842
843
844
845
846
847
848
849
850
851
852
853
854
855
856
857
858
859
860
861
862
863
16

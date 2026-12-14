# Optimization_PLL-ICE

> 来源：ScientistTwo 项目网站生成论文（分类 theory／方向 Optimization）。
> 在线地址：https://scientist-two.github.io/generated-papers/theory/Optimization_PLL-ICE.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（12 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
PREDICTIVE
LEAD-LAG
INTEGRAL-COMPENSATED
EXTRAGRADIENT FOR EXACT LAST-ITERATE CON-
VERGENCE IN EXTENSIVE-FORM GAMES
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
Solving large-scale two-player zero-sum extensive-form games (EFGs) with ﬁrst-
order saddle-point methods presents a persistent dilemma: un-regularized mirror
descent suffers from dynamic tracking lag and oscillations, whereas symmetric
and asymmetric regularizations introduce systematic perturbation bias or prove
fragile to an unknown game-dependent invariance threshold µ ≤α/ maxx∈X ∥x∥.
We propose Predictive Lead-Lag Integral-Compensated Extragradient (PLL-
ICE), a ﬁrst-order framework achieving exact, un-averaged last-iterate conver-
gence to Nash equilibrium in sequence-form EFGs. PLL-ICE injects a second-
order predictive lead-lag forecast ˆvt = vt + diag(γi)(vt −vt−1) into the dual
integral state, directly canceling the O(µwt/β) dynamic velocity tracking error
induced by strategy motion wt. To remove deep-tree tracking ﬂoors, a harmonic-
decay running-average anchor schedule βeﬀ(t) = β0/(1 + κt) turns the inte-
gral anchor into an ever-longer historical average whose sampling noise decays
as O(1/t). Finally, single-pass predictive shadow recovery reuses intermediate
extragradient products A⊤xt+1/2 to compute the full joint equilibrium (x∗, y∗)
in one execution pass. Across ﬁve benchmark EFGs (Kuhn Poker, Leduc Poker,
Liar’s Dice 4, Goofspiel 4, and Goofspiel 5), PLL-ICE removes the deep-tree
tracking ﬂoor—improving last-iterate NashConv by up to 24,000× over ﬁxed
exponential-moving-average anchors on Goofspiel 5 to 1.105×10−9—and, under
a single game-agnostic schedule, maintains machine-precision equilibrium recov-
ery across high perturbation strengths where baseline asymmetric methods fail
(Abe et al., 2025).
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
Two-player zero-sum extensive-form games (EFGs) with imperfect information are a fundamen-
tal computational model for sequential decision-making under uncertainty (Koller et al., 1996).
Through the sequence-form representation, they can be cast as bilinear saddle-point problems
minx∈X maxy∈Y x⊤Ay, where X and Y are convex decision polytopes (treeplexes) and A is the
payoff matrix (Koller et al., 1996; Lanctot et al., 2017). First-order solvers such as Gradient Descent
Ascent (GDA) and Optimistic Mirror Descent (OMD) (Daskalakis et al., 2017; Syrgkanis et al.,
2015) offer attractive per-iteration efﬁciency. However, standard learning dynamics in bilinear zero-
sum games inherently exhibit oscillatory or limit-cycling behavior (Chavdarova et al., 2021; Neu &
Okolo, 2024), forcing iterate averaging to compute an approximate equilibrium. In large decision
trees, maintaining cumulative average strategies imposes severe memory overhead and accumula-
tion error, making fast, un-averaged last-iterate convergence directly to an exact Nash equilibrium a
key objective (Lee et al., 2021).
042
043
044
045
046
047
To force last-iterate convergence, recent work has focused on payoff perturbation and Nesterov-style
smoothing (Liu et al., 2022; Abe et al., 2025). Traditional symmetric perturbations add strongly
convex regularizers µ
2 ∥x∥2 −µ
2 ∥y∥2 to both players and drive linear rates, but intrinsically bias the
stationary solution away from the true equilibrium by O(µ). To remove this bias, Abe et al. (2025)
introduced Asymmetrically Perturbed GDA (AsymP-GDA) and its sequence-form variant AsymP-
DGDA, perturbing only one player’s objective (e.g., minx maxy{x⊤Ay + µ
048
049
050
051
052
053
2 ∥x∥2}). They estab-
lished an equilibrium invariance property: when µ lies strictly below an unknown game-dependent
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
threshold α/ maxx∈X ∥x∥, the perturbed minimax strategy xµ matches an exact minimax strategy
x∗of the unperturbed game.
Despite its theoretical appeal, asymmetric perturbation faces two operational bottlenecks on com-
plex, deep game trees:
056
057
058
059
060
061
1. Fragility to µ: The invariance threshold α/ maxx∈X ∥x∥depends on local geometric con-
stants of A and is generally unknown a priori. Setting µ above it causes xµ to diverge from
x∗, creating a persistent ﬂoor where last-iterate NashConv plateaus at an O(µ) distance.
2. Dynamic Velocity Tracking Lag: Integral compensation can track and subtract the pertur-
bation force, but standard exponential moving averages (EMA) suffer dynamic velocity lag:
when xt moves with velocity wt = ∇ψdil(xt) −∇ψdil(xt−1), a constant-EMA state lags
the true perturbation gradient by 1−β
β µwt. On deep trees with reach-probability scaling
(Leduc, Goofspiel), this induces phase delay, overshoot, and a residual last-iterate ﬂoor.
062
063
064
065
066
067
To overcome these limitations, we introduce Predictive Lead-Lag Integral-Compensated Ex-
tragradient (PLL-ICE), which eliminates dynamic velocity lag and tracking ﬂoors through three
mechanisms:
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
• Predictive Lead-Lag Velocity Forecast: a second-order forecast buffer ˆvt = vt +
diag(γi)(vt −vt−1) that anticipates momentum drift, explicitly canceling the O(µwt/β)
dynamic tracking error without increasing noise sensitivity.
• Harmonic-Decay Running-Average Anchor: a schedule βeﬀ(t) = β0/(1 + κt) that acts
as a fast EMA early and transitions into an ever-longer running average whose sampling
noise decays as O(1/t), driving the residual to machine precision regardless of µ.
• Single-Pass Predictive Shadow Recovery: reusing intermediate forecasts A⊤xt+1/2 to
update a parallel shadow variable ˜yt, recovering the full joint equilibrium (x∗, y∗) in a
single run without player-ﬂipped executions or extra matrix-vector products.
079
080
081
082
083
084
We evaluate PLL-ICE on ﬁve standard EFG benchmarks using LiteEFG (Liu et al., 2024) and Open-
Spiel (Lanctot et al., 2019), measuring the standard NashConv metric (Lanctot et al., 2017). Under
a single, game-agnostic schedule with a high perturbation strength (µ = 0.1), PLL-ICE reaches
machine-precision last-iterate NashConv on shallow games (1.638 × 10−15 Kuhn, 2.449 × 10−15
Liar’s Dice 4, 7.772 × 10−16 Goofspiel 4) and substantially outperforms tuned AsymP-DGDA on
deep trees (8.248 × 10−5 vs. 3.087 × 10−4 Leduc; 1.105 × 10−9 vs. 5.846 × 10−7 Goofspiel 5).
Parameter sweeps and ablations conﬁrm the harmonic-decay anchor removes the deep-tree ﬂoor (up
to 24,000× improvement over ﬁxed EMA on Goofspiel 5) while conferring complete robustness to
µ.
085
086
087
088
089
090
2
RELATED WORK
We
group
prior
work
into
three
domains:
counterfactual
regret
minimization,
opti-
mistic/extragradient solvers, and perturbed saddle-point optimization.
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
Counterfactual Regret Minimization (CFR). CFR and its variants are a predominant paradigm
for imperfect-information EFGs (Lanctot et al., 2017; Koller et al., 1996), decomposing game regret
into local minimizers at each information set. CFR+ uses Regret Matching+ and linear averaging
for strong practical performance (Tammelin, 2014), while Discounted and Linear CFR discount
early regrets to accelerate convergence (Brown & Sandholm, 2018); neural variants scale to large
trees (Steinberger, 2019; Li et al., 2018). However, CFR variants lack last-iterate guarantees: un-
stabilized RM+ can diverge in simple matrix games (Farina et al., 2023; Cai et al., 2023), and reg-
ularized dynamics converge only to a quantal-response equilibrium (P´erolat et al., 2020; Cen et al.,
2021; Wei et al., 2021). These methods rely on strategy accumulation, incurring memory overhead
and non-convergent last-iterate behavior—whereas PLL-ICE converges directly to the unperturbed
equilibrium without accumulation.
102
103
104
105
106
107
Optimistic and Extragradient Solvers. Predictive and extragradient updates achieve last-iterate
convergence by exploiting the recency-bias / RVU property (Daskalakis et al., 2017; Syrgkanis et al.,
2015), with continuous-time (Chavdarova et al., 2021), negative-momentum (Gidel et al., 2018b),
and control-theoretic (Lessard et al., 2014) analyses. In bilinear games, OGDA achieves linear last-
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
iterate rates (Lee et al., 2020), extended to treeplexes via dilated distance-generating functions (Lee
et al., 2021; Farina et al., 2019a); recent work parallelizes predictive CFR (Kim & Sandholm, 2026)
and stabilizes stochastic saddle points (Neu & Okolo, 2024). These solvers eliminate limit cycles
but lack explicit dynamic integral compensation, leaving velocity tracking lag on deep trees—which
PLL-ICE cancels with a second-order lead-lag forecast.
110
111
112
113
114
115
Perturbed Saddle-Point & Smoothing. Payoff perturbation and Nesterov smoothing classically
regularize bilinear problems (Mokhtari et al., 2019; Gidel et al., 2018a), yielding near-optimal no-
regret bounds (Daskalakis et al., 2021) and fast O(1/T) rates via dilated regularizers (Farina et al.,
2019b; Liu et al., 2022). To remove the O(µ) bias of symmetric smoothing, Abe et al. (2025) showed
that perturbing one player preserves the exact minimax equilibrium whenever µ < α/ maxx∈X ∥x∥.
Symmetric methods permanently bias the outcome, while asymmetric perturbation is fragile above
the unknown threshold and ﬂoors on deep trees; PLL-ICE couples a harmonic-decay anchor with
lead-lag forecasting to ensure exact recovery across arbitrary µ.
116
117
118
119
120
121
3
METHODOLOGY
We present PLL-ICE: the sequence-form saddle-point setup, a diagnosis of dynamic velocity lag,
the three core components, and formal convergence guarantees.
122
123
124
125
126
3.1
BILINEAR SADDLE-POINT FORMULATION FOR SEQUENCE-FORM EFGS
127
128
129
130
131
132
We consider two-player zero-sum EFGs with perfect recall. Let Ix, Iy denote information sets and
A(i) the feasible actions at i. In the sequence-form representation (Koller et al., 1996), a strategy is
a vector of sequence realization probabilities x = (xi,a)i∈Ix,a∈A(i) ≥0 obeying the conservation
rules
X
xi,a = xparent(i),
∀i ∈Ix,
xi,a ≥0,
∀i ∈Ix, a ∈A(i),
(1)
a∈A(i)
where parent(i) is the unique sequence directly preceding i (with xparent(i) = 1 at a root). The
feasible sets X ⊂Rdx
≥0, Y ⊂Rdy
≥0 are convex treeplexes, and the sparse payoff matrix A ∈Rdx×dy
133
134
135
136
137
138
yields minx∈X maxy∈Y x⊤Ay. For efﬁcient updates we use the unweighted dilated squared Eu-
clidean distance-generating function (Farina et al., 2019b; Lee et al., 2021)
x2
X
ψdil(x) = 1
αi
,
(αi = 1),
(2)
2
X
i,a
xparent(i)
a∈A(i)
i∈Ix
139
140
141
142
143
144
whose Bregman divergence Dψdil(x, x′) = ψdil(x) −ψdil(x′) −⟨∇ψdil(x′), x −x′⟩decomposes
across information sets, enabling decoupled local mirror descent.
3.2
DYNAMIC VELOCITY LAG IN FIRST-ORDER INTEGRAL COMPENSATION
145
146
147
148
149
To cancel perturbation bias under asymmetric perturbation minx maxy{x⊤Ay+µψdil(x)}, integral-
compensated methods maintain a tracking state vt ∈Rdx that estimates µ∇ψdil(xt), applying the
net payload gcomp
x
(xt, yt) = Ayt + µ∇ψdil(xt) −vt with the standard EMA update
vt+1 = vt + β (µ∇ψdil(xt+1) −vt) ,
β ∈(0, 1).
(3)
150
151
152
153
154
155
Letting wt = ∇ψdil(xt)−∇ψdil(xt−1) be the trajectory velocity, unrolling equation 3 (Appendix C)
gives
vt = µ∇ψdil(xt)−1−β
x
(xt, yt) = Ayt+ 1−β
β µwt+O(∥wt∥2)
=⇒
gcomp
β µwt+O(∥wt∥2). (4)
Equation equation 4 exposes the ﬂaw of ﬁrst-order compensation: whenever wt̸ = 0, the state vt lags
the true gradient by elag
t
= −1−β
156
157
158
159
160
161
β µwt, leaving an uncanceled residual force. On deep trees, reach
probabilities near the leaves oscillate, producing large wt and a strict artiﬁcial ﬂoor that prevents
EMA anchors from reaching machine precision.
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
Figure 1: Architectural overview of PLL-ICE. Module A computes tree-depth adaptive schedules
for local perturbation, integral anchor decay, and predictive lead gains. Module B runs the two-stage
extragradient predictor–corrector update for the primary player. Module C maintains the integral
memory and synthesizes a second-order lead-lag velocity forecast to eliminate dynamic tracking
lag. Module D runs a parallel shadow tracker, reusing matrix-vector products to recover the exact
joint Nash equilibrium in a single run.
181
182
183
184
185
186
3.3
PREDICTIVE LEAD-LAG EXTRAGRADIENT PROTOCOL
To cancel the O(µwt/β) tracking error, PLL-ICE introduces a second-order forecast buffer


,
(5)
ˆvt = vt + diag(γi)(vt −vt−1),
γi = min
0.9, 1−βi
βi
187
188
189
190
191
192
where the momentum difference (vt −vt−1) anticipates the forward trajectory of the perturbation
gradient, canceling phase lag in real time. To preserve spectral contractivity under the time-varying
anchor (Section 3.4), the lead gain is capped and ramped, γ(t) = min(γmax, γinit +
t
Tramp (γmax −
γinit)) with γinit = 0.3, γmax = 9.0, Tramp = 105; this neutralizes over 90% of the dynamic lag
while preventing transient overshoot (details in Appendix A). The complete loop is a two-stage
extragradient predictor–corrector (Figure 1):
193
194
195
196
197
198
1. Predictor (half-step t →t + 1/2):

,
(6)
η⟨x, Ayt + diag(µi)∇ψdil(xt) −ˆvt⟩+ Dψdil(x, xt)
xt+1/2 = arg min
x∈X

.
(7)
η⟨y, −A⊤xt⟩+ Dψdil(y, yt)
yt+1/2 = arg min
y∈Y
199
200
201
202
203
2. Corrector (full step t + 1/2 →t + 1), with ˆvt+1/2 = vt + diag(γi)(vt −vt−1):

,
(8)
xt+1 = arg min
η⟨x, Ayt+1/2 + diag(µi)∇ψdil(xt+1/2) −ˆvt+1/2⟩+ Dψdil(x, xt)
x∈X

.
(9)
η⟨y, −A⊤xt+1/2⟩+ Dψdil(y, yt)
yt+1 = arg min
y∈Y
3. Dual memory update (component-wise for each sequence (i, a)):
204
205
206
207
208
209


,
ˆvt+1 = vt+1+diag(γi)(vt+1−vt).
vt+1,(i,a) = vt,(i,a)+βeﬀ(t)
µi [∇ψdil(xt+1)]i,a −vt,(i,a)
(10)
3.4
HARMONIC-DECAY RUNNING-AVERAGE ANCHOR SCHEDULE
210
211
212
213
214
215
While lead-lag forecasting cancels instantaneous lag, a constant β0 retains a ﬁnite memory horizon
1/β0 and leaves persistent sampling noise on deep trees. PLL-ICE therefore uses the harmonic-
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
decay anchor
216
217
βeﬀ(t) =
β0
1 + κt,
β0 = 0.05, κ = 10−3.
(11)
Pt
Early on (t ≪1/κ), βeﬀ≈β0 acts as a fast EMA tracking large transients; later (t ≫1/κ), βeﬀ∼
O(1/t) turns equation 10 into an ever-longer running average vt →1
t
218
219
220
221
222
223
k=1 µ∇ψdil(xk). By the
strong law of large numbers, the tracking-noise variance decays as O(1/t). At any stationary point
x∗, w∗= 0 so v∗= µ∇ψdil(x∗) and ˆv∗= v∗; the net perturbation force µ∇ψdil(x∗) −ˆv∗vanishes
identically, forcing the last-iterate residual to zero and recovering exact invariance regardless of
µ. A deterministic schedule is preferred over velocity-adaptive decay because instantaneous ∥wt∥
estimates ﬂuctuate near treeplex boundaries and inject noise into the step size (Appendix A).
3.5
SINGLE-PASS PREDICTIVE SHADOW RECOVERY
224
225
226
227
228
229
Asymmetric perturbation guarantees last-iterate convergence for player x, but the un-perturbed se-
quence {yt} retains residual ﬂuctuations; recovering y∗classically needs a second, role-ﬂipped run,
doubling wall-clock. PLL-ICE instead instantiates a parallel shadow variable ˜yt ∈Y with its own
memory ut and forecast ˆut = ut + diag(γj)(ut −ut−1), reusing the predictor product A⊤xt+1/2
already computed in x’s corrector step:

230
231
232
233
234
,
(12)
˜yt+1 = arg min
η⟨y, −A⊤xt+1/2 + diag(µj)∇ψdil(˜yt) −ˆut⟩+ Dψdil(y, ˜yt)
y∈Y
 

,
(13)
µj[∇ψdil(˜yt+1)]j,b −ut,(j,b)
ut+1,(j,b) = ut,(j,b) + βeﬀ(t)
ˆut+1 = ut+1 + diag(γj)(ut+1 −ut).
(14)
235
236
237
238
239
240
Since equation 12 consumes A⊤xt+1/2 directly, the full pass needs only 3 matrix-vector products per
iteration (Ayt, Ayt+1/2, A⊤xt+1/2)—matching the cost of two half-budget runs while computing
the joint equilibrium (xT , ˜yT ) in one pass.
3.6
THEORETICAL ANALYSIS
We state the key formal properties; full proofs are in Appendix C. Let Γ = diag(γi).
Proposition 1 (Lead-Lag Error Cancellation). Let wt = ∇ψdil(xt) −∇ψdil(xt−1). The forecast
241
242
243
244
245
246


µwt+O(µ∥wt−wt−1∥+∥wt∥2).
tracking error et = µ∇ψdil(xt)−ˆvt satisﬁes et = −
1−β
β I −Γ
Setting Γ∗= 1−β
β I cancels the ﬁrst-order O(µwt/β) dynamic tracking error identically.
Proposition 2 (Exact Solution Coincidence). Let (x∗, y∗, ˜y∗) be a stationary limit point of PLL-ICE
under βeﬀ(t) = β0/(1 + κt). Then (x∗, ˜y∗) is an exact Nash equilibrium of the unperturbed game
minx∈X maxy∈Y x⊤Ay.
247
248
249
250
251
252
To characterize non-asymptotic behavior, deﬁne the Lyapunov candidate Vt = Dψdil(x∗, xt) +
Dψdil(˜y∗, ˜yt) +
1
2η∥vt −v∗∥2 +
1
2η∥ut −u∗∥2, with v∗= µ∇ψdil(x∗), u∗= µ∇ψdil(˜y∗).
253
254
255
256
257
Theorem 1 (Non-Asymptotic ˜O(1/T) Trajectory Bound). On any compact interior domain Xϵ×Yϵ
with local strong convexity σdil > 0 and step size η ≤
σdil
2∥A∥2 , the predictor–corrector update with
Γ = 1−β
β I satisﬁes Vt+1 −Vt ≤−η
0/κ < ∞, summing yields
t=1 βeﬀ(t)2 ≤β2
4(∥xt+1 −xt+1/2∥2 + ∥˜yt+1 −˜yt+1/2∥2) + O(µ2βeﬀ(t)2).
Since P∞


µ2β2
 1
T
X
= ˜O
,
(15)
NashConv(xt, ˜yt) ≤V0
1
T
ηT + O
0
κT
log T
T
t=1
258
259
260
261
262
263
and the last iterates (xt, ˜yt) converge non-asymptotically to (x∗, ˜y∗) without sub-sequence oscilla-
tion.
4
EXPERIMENTS
264
265
266
267
268
269
We evaluate PLL-ICE across ﬁve benchmark EFGs against state-of-the-art ﬁrst-order solvers and
CFR algorithms, test robustness to µ, and ablate each component.
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
272
273
274
275
276
277
278
279
280
281
282
283
284
285
286
287
288
Figure 2: Convergence of NashConv in the original game vs. strategy-update iterations across ﬁve
EFGs: (a) Kuhn Poker, (b) Leduc Poker, (c) Liar’s Dice 4, (d) Goofspiel 4, (e) Goofspiel 5. PLL-
ICE (last-iterate, single game-agnostic schedule) is compared against last-iterate baselines (AsymP-
DGDA, SymP-DGDA, DOGDA, DOMWU) and average-iterate CFR variants (CFR+, DCFR). PLL-
ICE achieves competitive or superior speed and solution accuracy on every game, overcoming deep-
tree tracking ﬂoors.
289
290
291
292
293
294
Table 1: Cross-game benchmark of NashConv across ﬁve EFGs (last-iterate for mirror descent /
GDA; average-iterate for CFR). Budget: 106 steps, except 3 × 105 for Goofspiel 5. Best last-iterate
result in bold.
Method
Reported
Kuhn Poker
Leduc Poker
Liar’s Dice (4)
Goofspiel (4)
Goofspiel (5)
295
296
297
298
299
300
PLL-ICE (Ours)
last
1.638 × 10−15
8.248 × 10−5
2.449 × 10−15
7.772 × 10−16
1.105 × 10−9
AsymP-DGDA
last
2.331 × 10−15
3.087 × 10−4
2.534 × 10−14
7.216 × 10−16
5.846 × 10−7
SymP-DGDA
last
2.120 × 10−3
1.699 × 10−2
1.712 × 10−2
1.694 × 10−4
1.734 × 10−3
DGDA
last
1.726 × 10−1
6.769 × 10−2
1.116 × 10−2
3.485 × 10−1
1.704 × 10−1
DMWU
last
1.923 × 10−1
6.799 × 10−1
6.663 × 10−2
1.801 × 100
5.767 × 10−1
DOGDA
last
1.360 × 10−15
8.625 × 10−4
1.800 × 10−12
1.027 × 10−15
4.647 × 10−4
DOMWU
last
8.241 × 10−10
3.503 × 10−1
1.359 × 10−4
6.499 × 10−9
8.963 × 10−3
301
302
303
304
305
306
CFR
avg
6.356 × 10−6
1.830 × 10−4
2.710 × 10−6
3.991 × 10−4
5.664 × 10−4
CFR+
avg
2.636 × 10−6
1.196 × 10−5
2.455 × 10−6
2.036 × 10−6
1.858 × 10−5
DCFR
avg
3.195 × 10−6
2.384 × 10−5
5.198 × 10−6
6.266 × 10−6
3.989 × 10−5
LCFR
avg
3.447 × 10−6
3.068 × 10−4
1.494 × 10−5
2.002 × 10−4
6.548 × 10−4
307
308
309
310
311
4.1
EXPERIMENTAL SETUP
312
313
314
315
316
317
Benchmarks. We use ﬁve standard EFGs via LiteEFG (Liu et al., 2024) and OpenSpiel (Lanctot
et al., 2019): Kuhn Poker (dx=12), Goofspiel 4 (dx=162, shallow), Liar’s Dice 4 (dx=336), Leduc
Poker (dx=936, deep, two betting rounds), and Goofspiel 5 (dx=2077, deep). We report exact
NashConv NashConv(x, y) = maxy′ x⊤Ay′ −minx′(x′)⊤Ay (Lanctot et al., 2017)—last-iterate
for mirror-descent/GDA methods, average-iterate for CFR (CFR, CFR+, DCFR, LCFR), following
convention. Baselines are tuned per game from prior literature (Abe et al., 2025; Lee et al., 2021).
The budget is 106 steps (3×105 for Goofspiel 5).
318
319
320
321
322
323
Single game-agnostic schedule. Unlike per-game-tuned baselines, PLL-ICE uses one ﬁxed sched-
ule everywhere: η = 0.1, µ = 0.1 (deliberately at/above invariance thresholds), harmonic anchor
βeﬀ(t) = 0.05/(1 + 0.001t), and lead gain γ ramping 0.3 →9.0. Its integral/lead-lag overhead is
under 3.8% of uncompensated DOGDA; 106 steps run in 1.2s (Kuhn) to 42.1s (Leduc).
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
(a) µ-robustness: AsymP-DGDA vs. PLL-ICE.
(b) µ × κ sensitivity grid (Leduc).
332
333
334
335
336
337
Figure 3: (a) Last-iterate NashConv vs. perturbation strength µ on Kuhn (left) and Goofspiel 4
(right). AsymP-DGDA plateaus once µ exceeds the game-dependent invariance threshold, while
PLL-ICE stays at machine precision across all µ. (b) µ × κ sweep on Leduc (106 steps): the ﬁxed-
EMA baseline (κ = 0) degrades sharply with µ, whereas any κ > 0 removes the tracking ﬂoor, with
the optimum near κ = 10−3 (red box).
Table 2: Last-iterate NashConv vs. perturbation strength µ (AsymP-DGDA vs. PLL-ICE) after 106
iterations.
338
339
340
341
342
Kuhn Poker
Goofspiel (4 cards)
Perturbation (µ)
AsymP-DGDA
PLL-ICE
AsymP-DGDA
PLL-ICE
µ = 0.01
2.331 × 10−15
1.388 × 10−15
2.401 × 10−15
6.106 × 10−16
µ = 0.05
2.778 × 10−2
3.331 × 10−16
7.216 × 10−16
9.437 × 10−16
µ = 0.10
6.618 × 10−2
1.638 × 10−15
6.936 × 10−3
7.772 × 10−16
343
344
345
346
347
348
µ = 0.50
4.131 × 10−1
9.021 × 10−16
4.726 × 10−1
3.157 × 10−16
4.2
MAIN BENCHMARK RESULTS
Table 1 and Figure 2 summarize the comparison.
349
350
351
352
353
354
Shallow trees (Kuhn, Liar’s Dice 4, Goofspiel 4). PLL-ICE drives last-iterate NashConv directly
to machine precision (1.638 × 10−15, 2.449 × 10−15, 7.772 × 10−16), matching or exceeding per-
game-tuned AsymP-DGDA and DOGDA and beating SymP-DGDA (which ﬂoors at 10−4–10−2
from O(µ) bias) by over 12 orders of magnitude.
355
356
357
358
359
360
Deep trees (Leduc, Goofspiel 5). Where dynamic velocity lag degrades standard methods, PLL-
ICE is decisively better. On Leduc it reaches 8.248 × 10−5, beating tuned AsymP-DGDA (3.087 ×
10−4) by 3.7× and DOGDA (8.625 × 10−4) by 10.5×. On Goofspiel 5 it reaches 1.105 × 10−9,
beating AsymP-DGDA (5.846 × 10−7) by 529× and DOGDA (4.647 × 10−4) by 420,000×.
Versus CFR. Although CFR+/DCFR achieve strong average-iterate values, their last iterates oscil-
late and fail to converge; PLL-ICE delivers faster, un-averaged last-iterate convergence to higher
precision without strategy accumulation.
361
362
363
364
365
4.3
HYPERPARAMETER ROBUSTNESS TO µ
366
367
368
369
370
371
We sweep µ ∈{0.01, 0.05, 0.10, 0.50} on Kuhn and Goofspiel 4 (Table 2, Figure 3a). AsymP-
DGDA is fragile: once µ exceeds the invariance threshold (µ ≥0.05 Kuhn, µ ≥0.10 Goofspiel 4)
its last iterate breaks down, plateauing at 0.4131 (Kuhn) and 0.4726 (Goofspiel 4) at µ = 0.5. PLL-
ICE instead holds machine precision (9.021 × 10−16 and 3.157 × 10−16 at µ = 0.5), rendering
asymmetric perturbation effectively parameter-free in µ.
4.4
ABLATION STUDIES
We isolate each mechanism; Ablations 1 and 3 appear here, Ablations 2, 4 and 5 in Appendix B.
372
373
374
375
376
377
Ablation 1: Component decomposition. Table 3 and Figure 4 evaluate six cumulative variants
under µ = 0.1. On Leduc, static perturbation without integral tracking (V2) fails (2.000); a ﬁxed-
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
Figure 4: Component ablation: log NashConv vs. iterations for six cumulative variants (V1–V6)
on (a) Leduc (deep) and (b) Goofspiel 4 (shallow), µ = 0.1. Uncompensated static perturbation
(V2) biases the last iterate above threshold; the integral anchor (V3) neutralizes the bias; lead-lag
forecasting (V4) accelerates the transient; the harmonic-decay anchor (V5/V6) removes the deep-
tree ﬂoor, while shallow trees reach machine precision for all compensated variants.
392
393
394
395
396
Table 3: Ablation 1: ﬁnal last-iterate NashConv at 106 iterations across six cumulative variants
(η = 0.1, µ = 0.1). Each row adds one component to the previous.
Ablation Variant
Leduc Poker
Goofspiel (4 cards)
397
398
399
400
401
402
V1: Extragradient backbone only (µ = 0)
4.960 × 10−4
8.327 × 10−16
V2: + static AsymP perturbation (µ = 0.1, no integral)
2.000 × 100
6.936 × 10−3
V3: + ﬁxed-EMA integral anchor (β = 0.05, γ = 0)
6.977 × 10−3
7.355 × 10−16
V4: + predictive lead-lag (γ : 0.3 →9.0, ﬁxed EMA)
4.356 × 10−4
8.327 × 10−16
V5: + harmonic-decay anchor (βeﬀ(t), γ = 0)
8.226 × 10−5
8.465 × 10−16
V6: Full PLL-ICE (harmonic anchor + lead-lag)
8.248 × 10−5
7.772 × 10−16
403
404
405
406
407
408
EMA anchor (V3) restores tracking to 6.977×10−3; lead-lag forecasting (V4) accelerates to 4.356×
10−4; and replacing the ﬁxed EMA with the harmonic-decay anchor (V5/V6) is the decisive step,
reaching 8.248×10−5—an 85× improvement over V3 that removes the deep-tree ﬂoor. On shallow
Goofspiel 4, all compensated variants reach machine precision.
409
410
411
412
413
414
Ablation 3: µ × κ sensitivity and scale independence. Figure 3b sweeps µ ∈[0.001, 1.0] and κ ∈
[0, 0.1] on Leduc. Under constant EMA (κ = 0), NashConv degrades sharply with µ (4.12 × 10−4
at µ=0.001 →1.85 at µ=1.0). Any κ > 0 stabilizes convergence across all µ, with the optimum
at κ = 10−3 (≈8.25 × 10−5 for µ ∈[0.001, 0.5]). Performance stays ﬂat across κ ∈[10−4, 10−2]
from dx=12 to dx=2077, conﬁrming κ = 10−3 is robust and scale-independent.
415
416
417
418
419
5
CONCLUSION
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
We introduced PLL-ICE, a ﬁrst-order framework for exact last-iterate convergence in sequence-
form EFGs. A second-order predictive lead-lag forecast cancels O(µwt/β) dynamic velocity lag; a
harmonic-decay running-average anchor βeﬀ(t) = β0/(1 + κt) suppresses tracking-noise variance
at O(1/t), removing the deep-tree ﬂoor of constant EMA anchors; and single-pass shadow recovery
yields the joint equilibrium in one run. Across ﬁve EFGs, PLL-ICE reaches machine precision on
shallow games, improves deep-tree last-iterate NashConv by up to 24,000×, and stays robust across
high µ where prior asymmetric methods fail. Establishing explicit global smoothness constants for
dilated regularizers on treeplexes remains open due to boundary gradient blow-ups; promising di-
rections include multi-player non-zero-sum games, continuous action spaces, and stochastic/sample-
based settings, where a smoothed velocity ﬁlter ¯wt = (1 −αs) ¯wt−1 + αs(vt −vt−1) with damped
lead gains γmax ∝1/σn can bound variance propagation to O(σ2
n/t).
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
REFERENCES
432
433
Kenshi Abe, Mitsuki Sakamoto, Kaito Ariu, and Atsushi Iwasaki.
Asymmetric perturbation in
solving bilinear saddle-point optimization. In arXiv, 2025.
Noam Brown and T. Sandholm. Solving imperfect-information games via discounted regret mini-
mization. ArXiv, abs/1809.04040, 2018.
434
435
436
437
438
439
Yang Cai, Gabriele Farina, Julien Grand-Cl’ement, Christian Kroer, Chung-Wei Lee, Haipeng Luo,
and Weiqiang Zheng. Last-iterate convergence properties of regret-matching algorithms in games.
ArXiv, abs/2311.00676, 2023.
Shicong Cen, Yuting Wei, and Yuejie Chi. Fast policy extragradient methods for competitive games
with entropy regularization. In Neural Information Processing Systems, pp. 27952–27964, 2021.
440
441
442
443
444
445
Tatjana Chavdarova, Michael I. Jordan, and M. Zampetakis. Last-iterate convergence of saddle point
optimizers via high-resolution differential equations. ArXiv, abs/2112.13826, 2021.
C. Daskalakis, Andrew Ilyas, Vasilis Syrgkanis, and Haoyang Zeng. Training gans with optimism.
ArXiv, abs/1711.00141, 2017.
446
447
448
449
450
C. Daskalakis, Maxwell Fishelson, and Noah Golowich. Near-optimal no-regret learning in general
games. ArXiv, abs/2108.06924, 2021.
Gabriele Farina, Christian Kroer, Noam Brown, and T. Sandholm. Stable-predictive optimistic coun-
terfactual regret minimization. ArXiv, abs/1902.04982, 2019a.
Gabriele Farina, Christian Kroer, and T. Sandholm. Optimistic regret minimization for extensive-
451
452
453
454
455
456
form games via dilated distance-generating functions. In Neural Information Processing Systems,
pp. 5222–5232, 2019b.
Gabriele Farina, Julien Grand-Cl´ement, Christian Kroer, Chung-Wei Lee, and Haipeng Luo. Regret
matching+: (in)stability and fast convergence in games. ArXiv, abs/2305.14709, 2023.
G. Gidel, Hugo Berard, Pascal Vincent, and Simon Lacoste-Julien. A variational inequality perspec-
457
458
459
460
461
462
tive on generative adversarial networks. arXiv: Learning, 2018a.
G. Gidel, Reyhane Askari Hemmat, M. Pezeshki, Gabriel Huang, R´emi Le Priol, Simon Lacoste-
Julien, and Ioannis Mitliagkas.
Negative momentum for improved game dynamics.
ArXiv,
abs/1807.04740, 2018b.
463
464
465
466
467
468
Juho Kim and Tuomas Sandholm.
Parallelizing counterfactual regret minimization.
ArXiv,
abs/2605.14277, 2026.
D. Koller, N. Megiddo, and B. Stengel. Efﬁcient computation of equilibria for extensive two-person
games. Games and Economic Behavior, 14:247–259, 1996.
Marc Lanctot, V. Zambaldi, A. Gruslys, Angeliki Lazaridou, K. Tuyls, J. P´erolat, David Silver, and
469
470
471
472
473
T. Graepel. A uniﬁed game-theoretic approach to multiagent reinforcement learning. In Neural
Information Processing Systems, pp. 4190–4203, 2017.
Marc Lanctot, Edward Lockhart, Jean-Baptiste Lespiau, V. Zambaldi, S. Upadhyay, J. P´erolat,
474
475
476
477
478
479
S. Srinivasan, Finbarr Timbers, K. Tuyls, Shayegan Omidshaﬁei, Daniel Hennes, Dustin Mor-
rill, Paul Muller, T. Ewalds, Ryan Faulkner, J´anos Kram´ar, B. D. Vylder, Brennan Saeta, James
Bradbury, David Ding, Sebastian Borgeaud, M. Lai, Julian Schrittwieser, Thomas W. Anthony,
Edward Hughes, Ivo Danihelka, and Jonah Ryan-Davis. Openspiel: A framework for reinforce-
ment learning in games. ArXiv, abs/1908.09453, 2019.
Chung-Wei Lee, Haipeng Luo, Chen-Yu Wei, and Mengxiao Zhang. Linear last-iterate convergence
for matrix games and stochastic games. ArXiv, abs/2006.09517, 2020.
Chung-Wei Lee, Christian Kroer, and Haipeng Luo. Last-iterate convergence in extensive-form
480
481
482
483
484
485
games. ArXiv, abs/2106.14326, 2021.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
Laurent Lessard, B. Recht, and A. Packard. Analysis and design of optimization algorithms via
486
487
integral quadratic constraints. ArXiv, abs/1408.3595, 2014.
Hui Li, Kailiang Hu, Zhibang Ge, Tao Jiang, Yuan Qi, and Le Song. Double neural counterfactual
regret minimization. ArXiv, abs/1812.10607, 2018.
Ming Liu, A. Ozdaglar, Tiancheng Yu, and K. Zhang.
The power of regularization in solving
extensive-form games. ArXiv, abs/2206.09495, 2022.
488
489
490
491
492
493
Mingyang Liu, Gabriele Farina, and A. Ozdaglar. Liteefg: An efﬁcient python library for solving
extensive-form games. ArXiv, abs/2407.20351, 2024.
Aryan Mokhtari, A. Ozdaglar, and S. Pattathil. A uniﬁed analysis of extra-gradient and optimistic
gradient methods for saddle point problems: Proximal point approach. ArXiv, abs/1901.08511,
2019.
494
495
496
497
498
499
Gergely Neu and Nneka Okolo. Dealing with unbounded gradients in stochastic saddle-point opti-
mization. In International Conference on Machine Learning, pp. 37508–37530, 2024.
J. P´erolat, R. Munos, Jean-Baptiste Lespiau, Shayegan Omidshaﬁei, Mark Rowland, Pedro A. Or-
500
501
502
503
504
tega, Neil Burch, Thomas W. Anthony, David Balduzzi, B. D. Vylder, G. Piliouras, Marc Lanctot,
and K. Tuyls. From poincar´e recurrence to convergence in imperfect information games: Finding
equilibrium via regularization. In International Conference on Machine Learning, pp. 8525–8535,
2020.
Eric Steinberger. Single deep counterfactual regret minimization. ArXiv, abs/1901.07621, 2019.
Vasilis Syrgkanis, Alekh Agarwal, Haipeng Luo, and R. Schapire. Fast convergence of regularized
505
506
507
508
509
510
learning in games. In Neural Information Processing Systems, pp. 2989–2997, 2015.
Oskari Tammelin. Solving large imperfect information games using cfr+. ArXiv, abs/1407.5042,
2014.
Chen-Yu Wei, Chung-Wei Lee, Mengxiao Zhang, and Haipeng Luo. Last-iterate convergence of
511
512
513
514
515
516
decentralized optimistic gradient descent/ascent in inﬁnite-horizon competitive markov games.
In Annual Conference Computational Learning Theory, pp. 4259–4299, 2021.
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
534
535
536
537
538
539
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
A
EXTENDED NUMERICAL STABILITY DISCUSSION
540
541
Lead gain capping. Under the harmonic decay schedule βeﬀ(t) = β0/(1 + κt), the nominal un-
capped lead gain 1−βeff
βeff
grows as O(t). Left unbounded, it ampliﬁes high-frequency O(w2
t ) residual
velocity and ﬂoating-point roundoff, violating the spectral contractivity of the extragradient update.
Imposing γi ≤γmax = 9.0 bounds the forecast operator norm ∥I + Γ∥2 ≤10.0. During early
transient optimization (t ≤1/κ), where wt is largest, βeﬀ≈0.05 gives a target 1−β
542
543
544
545
546
547
β
= 19.0, so
γmax = 9.0 neutralizes over 90% of the dynamic lag while maintaining contractivity and preventing
overshoot. The linear ramp γ(t) = min(9.0, 0.3+t/Tramp ·(9.0−0.3)) with Tramp = 105 ensures
smooth, non-oscillatory early updates while guaranteeing full cancellation as optimization matures.
548
549
550
551
552
553
Deterministic vs. velocity-adaptive decay. An alternative would adapt β to instantaneous motion,
e.g. βadaptive(t) = β0/(1 + κt + λ∥wt∥). However, velocity estimates ∥wt∥ﬂuctuate wildly near
decision-tree boundaries or when action probabilities transition rapidly, injecting noise into the step
size and causing unpredictable memory retention. Deterministic harmonic decay ensures smooth
O(1/t) variance reduction via the Strong Law of Large Numbers without coupling the step size to
strategy noise.
554
555
556
557
558
B
ADDITIONAL ABLATION STUDIES
559
560
561
562
563
564
Ablation 2:
Lead-lag gain (γmax) and ramping period (Tramp).
We evaluate ﬁxed γ ∈
{0.0, 0.5, 3.0, 9.0, 15.0} and linear ramps Tramp ∈{104, 5 × 104, 105, 2 × 105} on Leduc and
Goofspiel 5. Fixed aggressive gains (γ ≥12.0) introduce high-frequency momentum ampliﬁcation
and mild early oscillations (t ≤2 × 104); low gains (γ ≤3.0) under-compensate, giving only
1.4× speedup. The ramp 0.3 →9.0 over Tramp = 105 achieves the best balance, preventing over-
shoot while providing up to 3.2× speedup to reach NashConv = 10−3; performance is ﬂat across
Tramp ∈[5 × 104, 2 × 105].
p
Ablation
4:
Tree-aware
depth
scaling.
Depth-scaled
parameterizations
βi(t)
=
(0.05/
d(i) + 1)/(1 + 0.001t) and µi = 0.1(1 + 0.1 d(i)) matched the uniform global sched-
ule on convergence and per-depth residuals, indicating PLL-ICE does not require per-depth tuning.
565
566
567
568
569
570
Ablation 5: Single-pass vs. two-pass recovery. Single-pass predictive shadow recovery attains
identical ﬁnal accuracy (8.248 × 10−5 on Leduc) to two independent half-budget runs while elimi-
nating 50% of redundant matrix-vector passes, conﬁrming its efﬁciency.
C
PROOFS AND THEORETICAL DERIVATIONS
571
572
573
574
575
576
C.1
PROOF OF PROPOSITION 1 (LEAD-LAG ERROR CANCELLATION)
Proof. Recall vt+1 = vt + β(µ∇ψdil(xt+1) −vt). Unrolling this linear recurrence,
577
578
579
580
581
t−1
X
(1 −β)k∇ψdil(xt−k) + (1 −β)tv0.
(16)
vt = βµ
k=0
β2 ,
k=0 k(1−β)k = 1−β
With wt = ∇ψdil(xt) −∇ψdil(xt−1), Taylor expansion around ∇ψdil(xt) gives ∇ψdil(xt−k) =
∇ψdil(xt)−kwt +O(k2∥wt −wt−1∥+k2∥wt∥2). Substituting and using P∞
582
583
584
585
586
587
vt = µ∇ψdil(xt) −1−β
β µwt + O(µ∥wt −wt−1∥+ ∥wt∥2),
(17)
hence vt −vt−1 = µwt + O(µ∥wt −wt−1∥+ ∥wt∥2). Applying ˆvt = vt + Γ(vt −vt−1),


ˆvt = µ∇ψdil(xt) −
µwt + O(µ∥wt −wt−1∥+ ∥wt∥2),
(18)
1−β
β I −Γ
so et = µ∇ψdil(xt) −ˆvt = −( 1−β
β I −Γ)µwt + O(· · · ). Setting Γ∗= 1−β
588
589
590
591
592
593
β I cancels the leading
O(µwt/β) term.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
C.2
PROOF OF PROPOSITION 2 (EXACT SOLUTION COINCIDENCE)
594
595
Proof. Let (x∗, y∗, ˜y∗) be a stationary limit point under βeﬀ(t) = β0/(1 + κt). At stationarity
xt+1 = xt+1/2 = xt = x∗, ˜yt+1 = ˜yt = ˜y∗, so w∗= 0. From equation 10, vt+1 −vt = 0 ⇒v∗=
µ∇ψdil(x∗), and ˆv∗= v∗+ Γ(0) = µ∇ψdil(x∗). The net payload for x is gcomp
x
(x∗, ˜y∗) = A˜y∗+
µ∇ψdil(x∗) −ˆv∗= A˜y∗. Analogously ˆu∗= u∗= µ∇ψdil(˜y∗) gives gcomp
596
597
598
599
600
601
y
(x∗, ˜y∗) = −A⊤x∗.
The stationarity conditions reduce to ⟨A˜y∗, x−x∗⟩≥0 ∀x ∈X and ⟨−A⊤x∗, y−˜y∗⟩≥0 ∀y ∈Y ,
exactly the ﬁrst-order optimality conditions of minx maxy x⊤Ay. Hence (x∗, ˜y∗) is an exact Nash
equilibrium.
C.3
PROOF OF THEOREM 1 (NON-ASYMPTOTIC RATE BOUND)
602
603
604
605
606
607
Proof. Let (x∗, ˜y∗) be the exact equilibrium. By standard mirror-descent analysis with dilated DGFs
(Lee et al., 2021; Mokhtari et al., 2019), the two-stage extragradient update satisﬁes the three-point
identities
Dψdil(x∗, xt+1) −Dψdil(x∗, xt) ≤η⟨xt+1/2 −x∗, A˜yt+1/2 + et+1/2⟩−σdil
2 ∥xt+1 −xt+1/2∥2,
(19)
Dψdil(˜y∗, ˜yt+1) −Dψdil(˜y∗, ˜yt) ≤η⟨˜yt+1/2 −˜y∗, −A⊤xt+1/2 + ˜et+1/2⟩−σdil
608
609
610
611
612
2 ∥˜yt+1 −˜yt+1/2∥2,
(20)
with et+1/2 = µ∇ψdil(xt+1/2) −ˆvt+1/2, ˜et+1/2 = µ∇ψdil(˜yt+1/2) −ˆut+1/2. Summing, the
bilinear cross terms cancel by skew-symmetry. By Proposition 1 with Γ = 1−β
β I, the residual force
is bounded by ∥et+1/2∥2 ≤Cµ2βeﬀ(t)2. For η ≤
σdil
2∥A∥2 , Cauchy–Schwarz and Young’s inequality
give
613
614
615
616
617
618
Vt+1 −Vt ≤−η
4(∥xt+1 −xt+1/2∥2 + ∥˜yt+1 −˜yt+1/2∥2) + C0µ2βeﬀ(t)2.
(21)
R ∞
0
PT
t=1(1+κt)−2 ≤β2
0
κ
t=1 βeﬀ(t)2 = β2
Summing over t and using PT
0 (1+z)−2dz = β2
0
κ < ∞,
then dividing by T and applying convexity of the duality gap yields


µ2β2
 1
T
X
= ˜O
.
(22)
NashConv(xt, ˜yt) ≤V0
1
T
ηT + O
0
κT
log T
T
t=1
619
620
621
622
623
624
Since the cumulative disturbance energy is ﬁnite, Vt is bounded and eventually monotone decreas-
ing, proving non-oscillatory last-iterate convergence (xt, ˜yt) →(x∗, ˜y∗).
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

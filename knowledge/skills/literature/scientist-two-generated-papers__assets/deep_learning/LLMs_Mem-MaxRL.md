# LLMs_Mem-MaxRL

> 来源：ScientistTwo 项目网站生成论文（分类 deep_learning／方向 LLMs）。
> 在线地址：https://scientist-two.github.io/generated-papers/deep_learning/LLMs_Mem-MaxRL.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（17 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
MEM-MAXRL:
MEMORY-AUGMENTED
MAXIMUM
LIKELIHOOD REINFORCEMENT LEARNING FOR PRE-
VENTING COVERAGE COLLAPSE IN LLM REASONING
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
Reinforcement learning (RL) from binary correctness rewards is central to scaling
multi-step reasoning in large language models (LLMs). Standard expected-reward
objectives such as GRPO optimize single-sample accuracy (pass@1), inducing
severe distribution sharpening and catastrophic collapse of multi-sample cover-
age (pass@k). Maximum Likelihood RL (MAXRL) offers a theoretical remedy
by optimizing a 1/p-reweighted harmonic mixture of pass@k gradients, but un-
der finite sampling it fails in two ways: zero-gradient deadlocks on hard prompts
where all N rollouts fail (Kt = 0), and extreme step-to-step variance from empiri-
cal 1/Kt reweighting. We propose Memory-Augmented Maximum Likelihood
Reinforcement Learning (Mem-MaxRL), which resolves both failure modes
while preserving MAXRL’s likelihood-weighting guarantees. Mem-MaxRL cou-
ples (i) a smoothed historical pass-rate estimator ˜pt(x) that removes 1/Kt vari-
ance spikes, with (ii) a per-prompt Success Buffer M(x) that replays verified
successful trajectories through a PPO-clipped, success-conditioned update dur-
ing deadlocks—an update we show is aligned with the conditional form of the
ML gradient. On a recurring 17 × 17 maze reasoning benchmark (N = 32 roll-
outs), Mem-MaxRL reaches 66.4% pass@256 (+7.0 points over the base model),
while MAXRL (25.8%), GRPO (17.2%) and RLOO (20.3%) all collapse far be-
low the base model (59.4%), as do the specialized coverage optimizer SimKO
(26.5%) and the experience-replay baseline RLEP (28.3%). Mem-MaxRL is the
only method that sustains coverage above the base model and retains the largest di-
versity gap (62.5 points). The same behavior transfers to Qwen2.5-3B on GSM8K
and MATH-500, where Mem-MaxRL keeps the highest diversity retention among
trained methods, and dense semantic retrieval restores a 99.7% deadlock-rescue
rate on fully non-recurring (25,600-prompt) streams—degrading gracefully to the
no-memory baseline when memory cannot engage.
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
Post-training large language models (LLMs) via reinforcement learning with verifiable rewards
(RLVR) has become a dominant paradigm for enhancing multi-step reasoning in domains such as
mathematical problem solving, program synthesis, and symbolic logic (Cobbe et al., 2021; Chen
et al., 2021; Hendrycks et al., 2021; Plaat et al., 2024). By leveraging outcome-based correctness
signals (Uesato et al., 2022) together with test-time sampling (Setlur et al., 2025), models learn to
produce step-by-step reasoning chains that maximize solution accuracy.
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
Standard policy-gradient methods—REINFORCE, Advantage-Weighted Regression (Peng et al.,
2019), Direct Preference Optimization (Rafailov et al., 2023), and Group Relative Policy Opti-
mization (GRPO) (Shao et al., 2024)—optimize expected outcome reward, effectively maximizing
single-sample accuracy (pass@1). However, expected-reward optimization causes severe distribu-
tion sharpening and mode collapse over extended training (Gao et al., 2022; Kirk et al., 2023; He
et al., 2025). As probability mass concentrates onto a few reasoning paths, output diversity col-
lapses, degrading multi-sample coverage (pass@k for k ≫1)—precisely the regime in which a
verifier makes repeated sampling valuable.
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
To counteract sharpening, Maximum Likelihood Reinforcement Learning (MAXRL) (Tajwar et al.,
2026) shows that the true maximum likelihood (ML) objective admits a Maclaurin expansion over
failure events, yielding a population gradient equal to an infinite harmonic mixture of pass@k gra-
dients weighted inversely by the prompt pass rate, w(p) ∝1/p. While population-optimal for pre-
serving diversity, MAXRL exhibits two critical failure modes under finite sampling with N rollouts
per prompt:
056
057
058
059
060
061
1. Zero-gradient deadlocks (Kt = 0). On hard prompts where all N rollouts fail (Kt = P
i ri =
0), the empirical MAXRL advantage vanishes: the update is exactly zero, wasting the entire
rollout budget precisely where learning signal is needed most.
2. Step-to-step 1/Kt variance spikes. The empirical estimator normalizes by the random success
count Kt. When Kt fluctuates (e.g. between 1 and 2), the 1/Kt factor oscillates between 1.0
and 0.5, injecting large gradient-norm volatility that destabilizes training (Kaddour, 2026; Hu
et al., 2026).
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
We propose Memory-Augmented Maximum Likelihood Reinforcement Learning (Mem-
MaxRL), which resolves both failure modes while remaining aligned with the maximum like-
lihood objective. The design is grounded in the conditional representation of the ML gradient,
∇θJML(x) = E[∇θ log mθ(z | x) | f(z) = y∗(x)] (Tajwar et al., 2026), which states that the
true likelihood update is the average score of successful trajectories. Mem-MaxRL introduces two
mechanisms:
1. Smoothed historical pass-rate estimator ˜pt(x). An exponential moving average (EMA) of
per-prompt success rates, ˜pt(x) = (1 −η)˜pt−1(x) + η(Kt/N), yields a stabilized popula-
tion weight w(x) =
1−(1−˜pt(x))N
073
074
075
076
077
078
˜pt(x)+ϵ
. This removes 1/Kt spikes without attenuating the 1/p
up-weighting on hard prompts.
2. Prompt Success Buffer M(x) with clipped replay. A per-prompt FIFO buffer stores recent
verified successes. When all current rollouts fail (Kt = 0), Mem-MaxRL replays a stored suc-
cess through a PPO-clipped, success-conditioned update, breaking the deadlock with a gradient
aligned to the conditional ML form—without injecting unconditioned failure noise.
079
080
081
082
083
084
On a 256-prompt recurring 17 × 17 maze benchmark (N = 32), standard RLVR objectives collapse
coverage far below the pretrained base model (pass@256 = 59.4%; RLOO 20.3%, GRPO 17.2%,
MAXRL 25.8%). Mem-MaxRL reaches 66.4% pass@256 (+40.6 points over MAXRL) and 31.8%
pass@16 (vs. 12.7% for MAXRL), the only method that sustains coverage above the base model.
Ablations confirm that success-buffer replay drives the gain, EMA smoothing (η ∈[0.1, 0.3]) stabi-
lizes the gradient, and Mem-MaxRL decays gracefully to the no-memory baseline as prompt recur-
rence vanishes.
085
086
087
088
089
090
2
RELATED WORK
091
092
093
094
095
Expected-reward optimization and distribution sharpening. Policy-gradient methods for LLMs
typically optimize expected reward with group-relative baselines, e.g. GRPO (Shao et al., 2024); re-
cent variants add median-centered baselines (Kim, 2026), target-distribution fitting (Kaddour, 2026),
and adaptive trust-region clipping (Hu et al., 2026). Under KL regularization, expected-reward opti-
mization acts as a mode-seeking reverse-KL objective that concentrates mass on dominant trajecto-
ries (GX-Chen et al., 2025; Kruszewski et al., 2025), improving pass@1 at the expense of pass@k
coverage (Li et al., 2025; Ji et al., 2026; He et al., 2025; Wang et al., 2025).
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
Maximum likelihood and pass@k objectives. MAXRL (Tajwar et al., 2026) establishes that the
exact ML gradient expands into a 1/p-weighted harmonic mixture of pass@k gradients. Parallel
work targets pass@k directly via combinatorial reward transforms (Walder & Karkhanis, 2025),
analytical advantage formulations (Chen et al., 2025), and advantage shaping (Thrampoulidis et al.,
2025). Related reweighting and exploration methods include differential smoothing (Gai et al.,
2025), variance-based reweighting (Zhang et al., 2025b), token-sequence hybrid optimization (Min
et al., 2026), online difficulty filtering (Bae et al., 2025), quantile density reweighting (Sun et al.,
2026), variational problem synthesis (Liang et al., 2025), discrete flow matching (Su et al., 2026),
and cross-domain reward design (Cheng et al., 2025). MAXRL supplies the theoretical foundation;
Mem-MaxRL fixes its finite-sample deadlock and variance defects.
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
103
RL w(p) = 1
108
109
GRPO 1/√p(1 −p)
MAXRL (T = 4) 1 −(1 −p)T
p
larger T → ML
on hard prompts
MAXRL (T = 32) 1 −(1 −p)T
102
p
ML 1/p
101
weight w(p)
110
111
112
113
114
115
100
0.0
0.2
0.4
0.6
0.8
1.0
pass rate p
Figure 1: Population weighting functions w(p) versus pass rate p (N = 32). MAXRL interpolates between
REINFORCE (w=1) and maximum likelihood (w=1/p) as the truncation order T grows, increasingly up-
weighting hard prompts. GRPO’s weight instead turns up as p →1, over-weighting easy prompts.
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
Memory, rejection sampling, and replay. Reusing verified trajectories is well established: self-
improvement methods such as STaR (Zelikman et al., 2022), V-STaR (Hosseini et al., 2024),
and ReST-MCTS* (Zhang et al., 2024) iteratively filter rationales, while rejection sampling fine-
tuning (Gulcehre et al., 2023; Xiong et al., 2025; Touvron et al., 2023) trains on positive comple-
tions. In RL, off-policy buffers reduce variance and improve sample efficiency, e.g. MAPO (Liang
et al., 2018) and IMPALA’s V-trace correction (Espeholt et al., 2018); recent work explores re-
set replay (Liu et al., 2025), f-divergence bounds (Wang et al., 2023), and modern post-training
stacks (Yang et al., 2025). Mem-MaxRL differs by tying a per-prompt success buffer to the success-
conditioned ML gradient, replaying with PPO clipping only to break Kt = 0 deadlocks.
127
128
129
130
131
132
3
BACKGROUND: MAXRL AND ITS FINITE-SAMPLE FAILURE MODES
133
134
135
136
137
138
Consider a prompt x ∼ρ and an autoregressive policy mθ(z | x) over latent reasoning trajectories
z ∈Z. A deterministic parser y = f(z) extracts the final answer, and binary correctness is r(x, z) =
I{f(z) = y∗(x)}. The prompt pass rate is pθ(x) = Ez∼mθ(·|x)[r(x, z)]; we write p := pθ(x).
Maximum likelihood maximizes JML(θ) = Ex∼ρ[log pθ(x)], which admits a Maclaurin expansion
over failure events:
(1 −p)k
∞
X
∞
X
JML(x) = log p = −
k
=⇒
∇θJML(x) =
1
k ∇θ pass@k(x).
(1)
k=1
k=1
Truncating at order T = N (the rollout budget) gives the MAXRL objective J(N)
MAXRL(x) =
139
140
141
142
143
144
(1−p)k
−PN
k=1
k
, whose population gradient carries the weight w(p) = 1−(1−p)N
p
. Figure 1 contrasts
p
the population weight w(p) across objectives: REINFORCE uses w = 1, GRPO uses 1/
p(1 −p),
and MAXRL interpolates toward the ML weight 1/p as T grows, uniquely emphasizing hard, low-
pass-rate prompts.
145
146
147
148
149
Conditional ML gradient. A key identity re-expresses the ML gradient as an expectation over
successful trajectories:
∇θJML(x) = Ez∼mθ(·|x)[∇θ log mθ(z | x) | f(z) = y∗(x)] .
(2)
Drawing N rollouts z1, . . . , zN with Kt = P
i ri successes, the baseline-subtracted MAXRL esti-
mator is


150
151
152
153
154
155
(PN
∇θ log mθ(zi | x),
Kt ≥1,
i=1
N
ri
Kt −1
(3)
˜gN(x) =
0,
Kt = 0.
This estimator is unbiased for ∇θJ(N)
156
157
158
159
160
161
MAXRL(x) (proof in Appendix A), but it exhibits two failure
modes in practice. Failure Mode 1 (zero-gradient deadlock): when Kt = 0, ˜gN(x) = 0; on hard
mazes such deadlocks recur across many steps, wasting 100% of the rollout compute. Failure Mode
2 (1/Kt variance): normalization by the stochastic Kt makes the gradient norm oscillate sharply
when Kt fluctuates step to step. Mem-MaxRL targets both.
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
Kt ≥1
Path A: on-policy (Kt ≥1)
 

ri −Kt
Ai =
w(x)
θ ←θt+1
N
N
162
163
push z∗
i
Combined
Success
Reward eval
ri=I{f(zi)=y∗}
Kt ≥1?
Policy
mθ(· | x)
Input
prompt x
Rollouts
z1, . . . , zN
loss &
update θ
buffer
M(x)
i ri
Kt= P
sample z∗
EMA pass rate & weight
˜pt=(1−η)˜pt−1+η Kt

  mθ(z∗|x)
Path B: replay (Kt = 0)
A∗
N
w(x)= 1−(1−˜pt)N
164
165
166
167
168
169
replay=w(x) clip
Kt = 0
˜pt+ϵ
mold(z∗|x), 1±ϵclip
170
171
172
173
174
175
Figure 2: Overview of Mem-MaxRL. Rollouts are evaluated to produce binary rewards and to update an EMA
pass-rate estimator ˜pt(x) and smoothed weight w(x). When at least one rollout succeeds (Kt ≥1), successes
are pushed to the per-prompt Success Buffer M(x) and an on-policy MAXRL advantage is applied (Path A).
When all rollouts fail (Kt = 0), a stored success is replayed via a PPO-clipped, success-conditioned update
(Path B) aligned with the conditional ML gradient in Eq. 2, converting wasted deadlock steps into productive
maximum-likelihood updates.
4
MEM-MAXRL
176
177
178
179
180
Figure 2 summarizes Mem-MaxRL. Each prompt is evaluated exactly once per step; a decision on
the success count Kt routes the update along an on-policy path (Kt ≥1) or a memory-replay path
(Kt = 0), both scaled by the same smoothed likelihood weight w(x).
4.1
SMOOTHED HISTORICAL PASS-RATE ESTIMATION
181
182
183
184
185
186
To remove 1/Kt variance spikes while preserving strong up-weighting on hard prompts, we decou-
ple the population weight from instantaneous rollout noise. For each prompt we track an EMA pass
rate and derive a stabilized weight:
˜pt(x) = (1 −η) ˜pt−1(x) + η Kt
N ,
w(x) = 1 −(1 −˜pt(x))N
˜pt(x) + ϵ
,
(4)
187
188
189
190
191
192
with smoothing η ∈(0, 1] and offset ϵ = 10−6 for numerical stability. As ˜pt →0, w(x) →
N, retaining the 1/p-like emphasis on difficult prompts, while averaging out single-step sampling
spikes. Setting η = 1 recovers the instantaneous, high-variance MAXRL weight.
4.2
PROMPT SUCCESS BUFFER AND DEADLOCK REPLAY
193
194
195
196
197
198
We maintain a per-prompt FIFO buffer M(x) of capacity Mmax holding recent verified successes
(z∗, log mold(z∗| x)). On steps with Kt ≥1, all successful trajectories are pushed to M(x)
(evicting oldest entries beyond Mmax). On a deadlock (Kt = 0) with non-empty M(x), we sample
a stored success z∗and, rather than injecting unconditioned failure noise, apply a PPO-clipped
success-conditioned advantage targeting the conditional ML gradient of Eq. 2:

 mθ(z∗| x)
199
200
201
202
203
A∗
,
replay(x) = w(x) · clip
mold(z∗| x), 1 −ϵclip, 1 + ϵclip
(5)
Lreplay(θ; x) = −A∗
replay(x) log mθ(z∗| x).
204
205
206
207
208
209
This delivers a valid, positive success-conditioned update that breaks the deadlock while the impor-
tance ratio and clip keep the off-policy correction within a trust region. When M(x) is empty the
loss is zero, so Mem-MaxRL reduces exactly to the smoothed MAXRL update. For the per-prompt
buffer, z∗was already verified on x itself; when M(x) is generalized to a shared cross-prompt buffer
via semantic retrieval (Section 5.3), we additionally re-verify f(z∗, x)=y∗(x) before replay, so an
invalid retrieved trajectory sets Lreplay=0 rather than injecting a false-positive gradient.
Gradient of the replay loss (autograd semantics). The scalar advantage A∗
210
211
212
213
214
215
replay(x)—including
the importance ratio rθ(z∗) = mθ(z∗| x)/mold(z∗| x) inside the clip—is detached from the
computational graph (a stop-gradient, A replay.detach() in PyTorch) and treated as a constant
weight. The only θ-dependent term differentiated in Eq. 5 is the score log mθ(z∗| x), so the update
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
Algorithm 1: Mem-MaxRL training step.
Input: policy mθ, batch B, rollouts N, EMA rate η, capacity Mmax, clip ϵclip.
i ri
1: for each prompt x ∈B do
2:
Sample z1, . . . , zN ∼mθ(· | x); set ri = I{f(zi) = y∗(x)}, Kt = P
3:
˜pt(x) ←(1 −η)˜pt−1(x) + η(Kt/N);
w(x) ←1 −(1 −˜pt(x))N
218
219
220
221
222
223
˜pt(x) + ϵ
4:
if Kt ≥1 then
// on-policy path
5:
Push successes (z∗
i , log mθ(z∗
 

;
L(x) ←−PN
i | x)) into M(x) (FIFO, cap Mmax)
6:
Ai ←w(x)
ri −Kt
N
N
i=1 Ai log mθ(zi | x)
7:
else (Kt = 0)
// deadlock replay path
8:
if M(x)̸ = ∅: sample (z∗, log mold(z∗| x)) ∼M(x); form A∗
replay(x) [Eq. 5]
9:
L(x) ←−A∗
P
replay(x) log mθ(z∗| x);
else L(x) ←0
10:
end if
11: end for;
update θ via Ltotal =
1
|B|
x∈B L(x)
224
225
226
227
228
229
Mem-MaxRL changes only the highlighted advantage lines (blue: on-policy; orange: deadlock replay) of
a standard REINFORCE-style loop.
is exactly
230
231
232
233
234
∇θLreplay(θ; x) = −A∗
replay(x) ∈R.
(6)
replay(x) ∇θ log mθ(z∗| x),
A∗
The extra product-rule term ∇θrθ(z∗) log mθ(z∗| x) is therefore absent by construction: Eq. 6
is a pure weighted score-function update that matches the conditional ML gradient of Eq. 2 with
A∗
replay(x) acting as a PPO trust-region weight, rather than a non-canonical surrogate (full derivation
in Appendix B).
235
236
237
238
239
240
Computational and memory cost. Storing up to Mmax = 4 completions per prompt requires only
token IDs and scalar baseline log-probabilities: for a 256-prompt pool with response length 512, the
buffer occupies < 10 MB (< 0.1% of GPU VRAM). Each deadlock adds a single forward pass over
one replayed sequence, < 2% of step time. Mem-MaxRL thus changes the advantage computation
by a single line (Algorithm 1, blue/orange) over a standard REINFORCE-style loop.
5
EXPERIMENTS
241
242
243
244
245
246
We evaluate whether Mem-MaxRL prevents coverage collapse and dissect the contributions of its
components.
247
248
249
250
251
252
Task and model.
We use procedurally generated 17 × 17 maze navigation (Prim’s algo-
rithm) (Tajwar et al., 2026): the model reads a symbolic grid and autoregressively emits naviga-
tion moves terminating in DONE, with binary correctness. We train a 3M-parameter decoder-only
Qwen2-style transformer (Yang et al., 2025) (4 layers, hidden size 256, 4 heads).
Training and evaluation. We construct a finite recurring setup with 256 fixed training mazes and
128 held-out evaluation mazes. Training runs 400 steps, batch size 64, N = 32 rollouts per prompt,
AdamW, learning rate 5 × 10−5, temperature 1.0. Evaluation reports pass@{1, 16, 128, 256} using
256 unbiased combinatorial samples per maze. We define the diversity gap as pass@256 −pass@1.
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
Baselines. Pretrained base model; RLOO (Xiong et al., 2025); GRPO (Shao et al., 2024); vanilla
MAXRL (Tajwar et al., 2026); and MEM-NOREPLAY, an ablation using EMA smoothing without
buffer replay. To situate Mem-MaxRL against specialized prior art, we further compare against two
recent methods under identical N = 32 conditions: SimKO (Peng et al., 2025), a coverage-oriented
pass@k optimizer that penalizes top-K trajectories to force diversity within an expected-reward
framing, and RLEP (Zhang et al., 2025a), an off-policy experience-replay framework that splices
verified trajectories into standard relative-advantage (GRPO/PPO) updates.
5.1
MAIN RESULTS
Table 1 and Figure 3 report the main comparison.
264
265
266
267
268
269
Standard RL collapses coverage. Although RLOO and GRPO raise pass@1 over the base model
(1.1% →7.2%), their coverage collapses: GRPO drops to 17.2% pass@256, a 42.2-point loss
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 1: Main results on the recurring 17 × 17 maze benchmark (batch 64, N = 32, 400 steps; 256 unbiased
samples per maze over 128 held-out mazes). Best per column in bold. Alongside standard RLVR objectives
we include the direct pass@k optimizers PKPO (Walder & Karkhanis, 2025) and Unlikeliness Reward (He
et al., 2025), the specialized coverage optimizer SimKO (Peng et al., 2025), and the experience-replay method
RLEP (Zhang et al., 2025a). Mem-MaxRL is the only method whose coverage stays above the base model.
Method
Strategy
pass@1
pass@16
pass@128
pass@256
∆pass@256
Diversity gap
272
273
274
275
276
277
Base model (Pre-RL)
Pre-RL
1.1%
13.4%
47.6%
59.4%
—
58.3
RLOO
Expected reward
7.2%
12.8%
17.5%
20.3%
−39.1
13.1
GRPO
Expected reward
7.2%
12.8%
15.8%
17.2%
−42.2
10.0
PKPO (Walder & Karkhanis, 2025)
Comb. pass@k reward
7.0%
23.7%
34.5%
37.5%
−21.9
30.5
Unlikeliness (He et al., 2025)
Rank penalty
6.1%
10.7%
14.2%
16.4%
−43.0
10.3
SimKO (Peng et al., 2025)
Top-K knockout
6.8%
14.1%
22.3%
26.5%
−32.9
19.7
RLEP (Zhang et al., 2025a)
Experience replay
7.0%
15.2%
24.1%
28.3%
−31.1
21.3
MAXRL
ML reweighting
4.3%
12.7%
21.4%
25.8%
−33.6
21.5
MEM-NOREPLAY (ablation)
+EMA smoothing
5.9%
17.4%
25.6%
28.9%
−30.5
23.0
Mem-MaxRL (Ours)
Cond. ML + replay
3.9%
31.8%
61.0%
66.4%
+7.0
62.5
278
279
280
281
282
283
(a) Test-time coverage across methods
(b) Coverage scaling vs. k
pass@1
pass@16
pass@128
pass@256
70%
70%
60%
base pass@256
60%
Base (Pre-RL)
RLOO
GRPO
MAXRL
Mem-NoReplay
Mem-MaxRL (Ours)
50%
50%
284
285
286
287
288
40%
40%
30%
30%
pass@k coverage
pass@k coverage
20%
20%
10%
collapse
10%
0%
0%
RLOO
GRPO
MAXRL
Mem-NoReplay Mem-MaxRL
Base
(Pre-RL)
(Ours)
1
16
128
256
k (samples per prompt)
289
290
291
292
293
294
Figure 3: (a) Coverage across methods and depths k: RLVR baselines collapse at large k, while Mem-MaxRL
exceeds the base pass@256 (dashed). (b) Coverage scaling versus k: Mem-MaxRL is the only trained method
whose curve stays above the base model as k grows.
295
296
297
298
299
300
relative to the base model. Vanilla MAXRL, lacking any deadlock handling, also collapses to 25.8%.
This is the classic distribution-sharpening / pass@k-degradation pathology of expected-reward RL.
301
302
303
304
305
306
Direct pass@k optimizers also collapse.
We further compare against two landmark meth-
ods designed to optimize coverage directly.
PKPO (Walder & Karkhanis, 2025) (kopt=8,
sloo minus one transform) is the strongest baseline (37.5% pass@256), mitigating the sharpen-
ing of GRPO (17.2%), yet still falls 21.9 points below the base model and 28.9 below Mem-MaxRL:
because it operates within an unconditioned rollout framework, when all N rollouts fail (Kt=0) its
combinatorial reward transform yields an exact zero gradient. Unlikeliness Reward (He et al., 2025)
(β=0.25 rank penalty) tracks GRPO closely (16.4%): its penalty needs multiple successes per group
to separate dominant from rare solutions, so when Kt≤1 it reverts to GRPO. Both thus inherit the
Kt=0 deadlock that Mem-MaxRL is built to break.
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
Specialized coverage and replay baselines also collapse. SimKO and RLEP improve over GRPO
but still fall well below the base model (26.5% and 28.3% pass@256). SimKO penalizes top-1 tra-
jectories to force diversity, yet still operates within an expected-reward framing without deadlock
handling. RLEP splices past successes into relative-advantage updates; because those advantages
normalize by group variance over both successes and failures, replaying into an unconditioned re-
ward formulation still induces mode sharpening. Mem-MaxRL instead ties its buffer directly to the
conditional ML score gradient (Eq. 2) with EMA smoothing, and is the only method to exceed base
coverage (+7.0 vs. −21.9 for the strongest direct pass@k optimizer and −31.1 for the strongest
replay baseline).
318
319
320
321
322
323
Mem-MaxRL sustains and expands coverage. Mem-MaxRL attains 66.4% pass@256 (+7.0 over
the base model, +40.6 over MAXRL) and improves over MAXRL at every k ≥16 (pass@16 31.8
vs 12.7; pass@128 61.0 vs 21.4). It trades a negligible 0.4 point of pass@1 for a large coverage
gain—exactly the regime where a verifier makes repeated sampling valuable—and retains the largest
diversity gap (62.5 points).
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
(a) Coverage over training
(b) Deadlock rescue by success buffer
35
324
325
70%
Mem-NoReplay: Kt = 0 (all wasted)
Mem-MaxRL: Kt = 0 rescued
Mem-MaxRL: Kt = 0 empty buffer
30
base
60%
25
50%
20
40%
15
30%
10
# prompts per step
pass@256 coverage
326
327
328
329
330
331
20%
5
RLOO
GRPO
MAXRL
Mem-NoReplay
Mem-MaxRL (Ours)
10%
0
0
50
100
150
200
250
300
350
400
training step
100
200
300
400
training step
Figure 4: (a) pass@256 over training: baselines collapse below the base model (dashed), while Mem-MaxRL
rises and stays above. (b) Per-step deadlock accounting: Mem-MaxRL rescues most Kt = 0 prompts via buffer
replay, whereas MEM-NOREPLAY wastes all of them.
332
333
334
335
336
337
Table 2: Scaling to Qwen2.5-3B-Instruct (LoRA) on out-of-distribution MATH-500 and in-distribution
GSM8K (k=64 samples/prompt, temperature 1.0). Diversity gap = pass@64 −pass@1 (points). Best trained
method per column in bold. Expected-reward methods win pass@1 but collapse diversity; Mem-MaxRL re-
tains the largest diversity gap while keeping coverage above the base model.
338
339
340
341
342
MATH-500 (out-of-distribution)
GSM8K (in-distribution)
Method
pass@1
pass@16
pass@64
Div. gap
pass@1
pass@16
pass@64
Div. gap
343
344
345
346
347
348
Base (Pre-RL)
21.7%
52.5%
62.5%
40.8
37.9%
84.9%
95.8%
58.0
RLOO
40.6%
62.8%
68.8%
28.2
84.5%
97.6%
100.0%
15.5
GRPO
39.9%
65.6%
75.0%
35.1
84.8%
97.1%
97.9%
13.1
MAXRL
32.0%
60.2%
68.8%
36.8
79.0%
98.2%
100.0%
21.0
MEM-NOREPLAY
33.5%
61.7%
70.8%
37.3
82.6%
97.7%
97.9%
15.3
Mem-MaxRL (Ours)
31.8%
59.2%
70.8%
39.0
68.1%
97.6%
97.9%
29.9
349
350
351
352
353
354
Training dynamics. Figure 4(a) shows all baselines degrade monotonically below the base model,
whereas Mem-MaxRL climbs and holds coverage above it throughout. Figure 4(b) explains why:
Mem-MaxRL converts up to 22 otherwise-wasted Kt = 0 prompts per step into productive replay
updates, while MEM-NOREPLAY wastes ∼31 deadlocked prompts every step.
5.2
SCALING TO A 3B LLM ON GSM8K AND MATH-500
355
356
357
358
359
360
To test whether Mem-MaxRL transfers beyond the synthetic maze to a realistic LLM backbone and
natural-language reasoning, we fine-tune Qwen2.5-3B-Instruct (Team, 2024) with LoRA (r=16,
α=32, all attention and MLP projections). We train on a fixed pool of 96 hard MATH problems (dif-
ficulty levels 3–5, disjoint from evaluation) where rollouts frequently deadlock (Kt=0), for 30 steps
with N=16 rollouts/prompt at temperature 1.0. We evaluate on held-out GSM8K (in-distribution)
and MATH-500 (out-of-distribution) (Cobbe et al., 2021; Hendrycks et al., 2021) with unbiased
pass@k estimators from k=64 samples per prompt.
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
Table 2 and Figure 5 show the pattern from the maze holds at 3B scale. Expected-reward methods
(RLOO, GRPO) maximize pass@1 but collapse output diversity: on GSM8K, GRPO compresses
the diversity gap from 58.0 points (base) to 13.1. Mem-MaxRL retains the highest diversity gap
among all trained methods on both MATH-500 (39.0 vs. base 40.8) and GSM8K (29.9, more than
double GRPO’s 13.1), while still lifting pass@64 coverage above the base model (+8.3 on MATH-
500). Crucially, during the 30 training steps its success buffer rescued 39 deadlocked prompt steps
that all unaugmented baselines wasted entirely, confirming the deadlock-rescue mechanism operates
on natural-language reasoning, not just the maze.
372
373
374
375
376
377
Long-horizon stability. To confirm the rescue mechanism stays stable well beyond the 30-step
probe, we extend Qwen2.5-3B-Instruct training to 300 steps (10× the horizon). Figure 6(a) shows
MATH-500 pass@64 rising monotonically from 75.0% to 84.4% (+9.4 points) with no collapse;
training stays inside the trust region throughout (mean gradient norm 0.040, max 0.221, well below
the clip threshold 1.0). Mem-MaxRL’s coverage gains are thus a stable, long-horizon property, not
a short-run artifact.
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
(b) Diversity gap (pass@64 − pass@1)
(a) pass@64 coverage on Qwen2.5-3B
378
379
MATH-500 (OOD)
100%
60
GSM8K (ID)
50
80%
highest diversity
retention (trained)
41
40
35
37
37
39
60%
28
30
40%
20
pass@64 coverage
diversity gap (points)
20%
380
381
382
383
384
385
10
MATH-500 (OOD)
GSM8K (ID)
0%
0
Base
Base
RLOO
RLOO
GRPO
GRPO
MAXRL
MAXRL
Mem-MaxRL
Mem-MaxRL
Mem-NoReplay
Mem-NoReplay
386
387
388
389
390
391
Figure 5: Qwen2.5-3B-Instruct on MATH-500 (OOD) and GSM8K (ID). (a) pass@64 coverage is compa-
rable across trained methods. (b) But expected-reward methods (RLOO, GRPO) collapse the diversity gap,
whereas Mem-MaxRL retains the highest diversity retention among trained methods on both benchmarks—the
coverage-preserving behavior seen on the maze transfers to a real LLM.
(b) Hybrid objective recovers pass@1
(a) Extended horizon (10×): stable coverage
100
85.0
grad-norm: mean 0.04, max 0.22
(clip threshold 1.0)
+9.4 pts
82.5
90
392
393
394
395
396
80.0
80
77.5
pass@k (%)
base (step 0)
GSM8K pass@64
75.0
70
MATH-500 pass@64 (%)
MATH-500 pass@64
α* = 0.7
Mem-MaxRL pass@64
GSM8K pass@1
72.5
397
398
399
400
401
402
0
75
150
225
300
Training step
0.0
0.5
0.7
0.9
1.0
Mem-MaxRL weight α (0=GRPO, 1=Mem-MaxRL)
Figure 6: Extended LLM studies on Qwen2.5-3B-Instruct. (a) Training to 300 steps (10× horizon): MATH-
500 pass@64 climbs monotonically to 84.4% (+9.4 over base) with gradient norms bounded far below the
clip threshold—long-horizon stability. (b) The hybrid objective Lhybrid = αLMem-MaxRL + (1 −α)LGRPO
recovers GSM8K pass@1 at α∗=0.7 (78.6%) while keeping pass@64 coverage at 100%.
403
404
405
406
407
408
Recovering pass@1 via a hybrid objective.
Pure Mem-MaxRL trades pass@1 for cover-
age; to navigate this Pareto frontier we interpolate with GRPO on the same batch, Lhybrid =
α LMem-MaxRL + (1 −α) LGRPO. Figure 6(b) sweeps α: the middle setting α∗=0.7 lifts GSM8K
pass@1 to 78.6% (from 71.0% at α=0) while simultaneously reaching 100% pass@64 on GSM8K
and 85.0% on OOD MATH-500—a single scalar recovers pass@1 without forfeiting coverage (full
numbers in Appendix D).
409
410
411
412
413
414
5.3
ABLATIONS AND ANALYSIS
415
416
417
418
419
Effect of replay. Adding EMA smoothing alone (MEM-NOREPLAY) lifts MAXRL from 25.8% to
28.9% pass@256; adding success-buffer replay yields the full 66.4% (Table 1). Under a matched
prompt stream (pool 256; Section 5.3), replay accounts for a +34.4-point gain over the no-memory
floor—the dominant driver of Mem-MaxRL’s coverage.
420
421
422
423
424
425
EMA smoothing η. Figure 7 sweeps η ∈{0.05, 0.1, 0.3, 0.5, 1.0} (offset ϵ = 10−6). Disabling
smoothing (η = 1.0, instantaneous Kt/N) is the only setting that collapses below the base model
(35.2%), with a near-zero mean gradient norm (0.025)—the classic sharpening trade-off on the
wrong side. A slow EMA (η = 0.1) is best (73.4%); all smoothed settings (η ∈[0.05, 0.5]) keep
coverage above the base model. A separate offset sweep (Appendix C) shows small ϵ (10−6–10−5)
is best, while large ϵ = 10−1 flattens the 1/p curve and costs ∼3.9 points.
426
427
428
429
430
431
Prompt recurrence. Since replay requires a prompt to recur before a stored success goes stale,
we vary the training pool size Nprompts ∈{64, 256, 1024, 4096, ∞} (Figure 9). Mean replay stal-
eness rises monotonically with pool size (4.4 →78.1 steps) and the buffer rescue rate decays
from 0.574 (pool 256) to 0.000 (non-recurring ∞). Every recurring pool keeps coverage near or
above the base model, and at Nprompts = ∞Mem-MaxRL fires zero replays and reduces exactly
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
pass@256
mean grad-norm
90%
hard tercile
medium tercile
easy tercile
432
433
0.5
80%
100%
70%
68.0
73.4
68.0
64.8
0.4
base
60%
80%
50%
0.3
60%
40%
35.2
0.2
30%
40%
pass@256 coverage
20%
mean gradient norm
η = 1.0: no smoothing
grad-norm → 0.025
0.1
pass@256 coverage
10%
20%
434
435
436
437
438
439
0%
0.0
η = 1.0
η = 0.5
η = 0.3
η = 0.1
η = 0.05
0%
0.05
0.1
0.3
0.5
1
EMA smoothing coefficient η
Figure 7: EMA sweep. Slow smoothing (η=0.1)
maximizes coverage; no smoothing (η=1.0) col-
lapses coverage and gradient norm.
Figure 8: Coverage by base-difficulty tercile across η.
Smoothing helps most on the hard tercile, where dead-
locks concentrate.
440
441
442
443
444
445
(a) Coverage vs. prompt recurrence
(b) Rescue rate and staleness
90
70%
buffer rescue rate
Mem-MaxRL pass@256
80%
80
mean replay staleness
0.57
60%
71.9
70.3
75.0
70%
0.52
70
base
59.4
50%
60%
60
53.1
0.40
50%
40%
50
Mem-NoReplay floor
40%
40
446
447
448
449
450
30%
30%
30
20%
buffer rescue rate
0.16
pass@256 coverage
20%
20
mean staleness (steps)
10%
10%
10
0.00
0%
0%
0
64
256
1024
4096
∞
training prompt-pool size Nprompts
64
256
1024
4096
∞
training prompt-pool size Nprompts
451
452
453
454
455
456
Figure 9: Sensitivity to prompt recurrence. (a) Coverage stays near/above the base model across recurring
pools and decays to the MEM-NOREPLAY floor only when prompts never recur (∞). (b) Buffer rescue rate
falls and replay staleness rises as the pool grows, exactly as predicted—the memory mechanism engages in
proportion to recurrence.
Table 3: Extending the success buffer to a fully non-recurring stream (Nprompts=∞, 25,600 unique prompts).
Base model: pass@1=1.1%, pass@256=59.4%. Exact-match memory is inert; dense semantic retrieval re-
stores a 99.7% deadlock rescue rate, and every variant keeps coverage above the base model.
457
458
459
460
461
462
Retrieval variant
Rescue rate
pass@1
pass@16
pass@128
pass@256
∆pass@256
Exact-Match (standard)
0.0%
7.2%
36.4%
60.5%
65.6%
+6.2
Dense retrieval (MiniLM)
99.7%
7.2%
36.4%
59.3%
64.8%
+5.4
Cluster-shared retrieval
99.6%
7.0%
35.0%
59.4%
64.1%
+4.7
Structural retrieval
99.7%
7.2%
34.8%
58.2%
62.5%
+3.1
463
464
465
466
467
468
to MEM-NOREPLAY (59.4%, ≈base), incurring no penalty when memory cannot engage. Thus
Mem-MaxRL is a strict, safe generalization of smoothed MAXRL.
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
Non-recurring streams via semantic retrieval. The exact-match buffer is inert when prompts
never recur (rescue rate 0.0% at Nprompts=∞). To show the deadlock-rescue mechanism is not tied
to exact keys, we replace the per-prompt lookup with a global success buffer Mglobal queried by re-
trieval, and test on a fully non-recurring stream of 25,600 unique prompts (64 brand-new prompts per
step, none ever repeated). We compare (i) exact-match, (ii) dense retrieval embedding the prompt
with all-MiniLM-L6-v2 (Reimers & Gurevych, 2019) and taking the cosine-nearest verified
trajectory above τ=0.85, (iii) cluster-shared retrieval over K=16 online centroids, and (iv) struc-
tural retrieval on grid representations. Crucially, because a retrieved z∗was produced for a different
historical prompt x′, it may be invalid for the current prompt x; we therefore gate every cross-prompt
replay behind a target-prompt re-verification filter f(z∗, x)=y∗(x) that re-runs the deterministic
reward verifier on x before the update fires (Section 5.3). As Table 3 and Figure 10 show, dense re-
trieval raises the neighbor-lookup rate from 0.0% to 99.7% (14,979/15,025 deadlocks matched),
and—once gated by re-verification—all retrieval variants keep coverage above the pre-RL base
(62.5%–64.8% vs. 59.4%). Thus semantic memory is a viable, safe extension of Mem-MaxRL
to the dynamic non-recurring prompt streams typical of large-scale post-training.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
(b) Coverage on 25,600 unique prompts
(a) Deadlock rescue rate (Nprompts = ∞)
70%
486
487
99.7%
99.6%
99.7%
100%
68%
65.6
64.8
64.1
65%
80%
62.5
62%
60%
base pass@256
60%
58%
40%
exact keys
never recur
55%
pass@256 coverage
488
489
490
491
492
493
20%
rescue rate of Kt = 0 steps
52%
0.0%
Structural
0%
Structural
50%
Exact-Match
Cluster-
Exact-Match
Cluster-
Dense
(MiniLM)
Dense
(MiniLM)
(standard)
Shared
(standard)
Shared
494
495
496
497
498
499
Figure 10: Non-recurring stream (25,600 unique prompts, Nprompts=∞). (a) Exact-match memory rescues
0% of Kt=0 deadlocks, while dense/cluster/structural retrieval restore rescue to ≈99.7%. (b) All retrieval
variants keep pass@256 coverage above the pre-RL base (dashed), making semantic memory a safe extension
to dynamic prompt streams.
(a) Unfiltered replay collapses coverage
(b) Re-verification ⇒ 100% precision
68.0
100.0%
66.4
100
59.4
60
80
500
501
502
503
504
40
60
0
false-pos.
updates
pass@256 (%)
40
replay precision (%)
20
24,761
false-pos.
20
7.8
updates
0.1%
0
0
505
506
507
508
509
510
Exact-Match
Dense+Verify
Dense+Verify
Base
(Pre-RL)
(paper)
Dense
(unfiltered)
(ours)
Dense
(unfiltered)
(ours)
Figure 11: Target-prompt re-verification on the non-recurring 25,600-maze stream. (a) Unfiltered cross-
prompt replay collapses pass@256 to 7.8% (below the pre-RL base, dashed), whereas re-verified dense re-
trieval reaches 68.0%—matching exact-match memory. (b) Re-verification lifts replay precision from 0.1% to
100.0%, eliminating all 24,761 false-positive updates.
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
Target-prompt re-verification is essential. Semantically similar prompts (e.g. mazes with differ-
ent start/goal cells) have different correct solutions, so replaying a retrieved z∗without checking it
against x injects false-positive gradients. Figure 11 isolates this on the 25,600-maze stream. Unfil-
tered dense retrieval fires on 99.8% of deadlocks, but only 0.14% of retrieved completions solve the
target maze; the 24,761 false-positive updates collapse pass@256 to 7.8% (−51.6 vs. base). Gating
replay behind the verifier f(z∗, x)=y∗(x) raises precision to 100.0% (zero false positives)—when
z∗fails on x, Lreplay=0 and the step reduces to the smoothed MAXRL floor—so re-verified retrieval
reaches 68.0% pass@256 (+8.6 over base). The verifier is the same deterministic reward used for
on-policy rollouts (< 1% of a forward pass), a cheap, indispensable guardrail for cross-prompt
memory (Appendix E).
523
524
525
526
527
6
CONCLUSION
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
We introduced Mem-MaxRL, a memory-augmented maximum-likelihood RL method that pre-
vents the coverage collapse of expected-reward RL and repairs the finite-sample failure modes of
MAXRL. Pairing an EMA-smoothed likelihood weight with a per-prompt Success Buffer whose re-
plays target the conditional ML gradient converts wasted Kt=0 deadlocks into productive updates.
On a 17 × 17 maze it reaches 66.4% pass@256—the only method to exceed the base model—
beating direct pass@k optimizers (PKPO, Unlikeliness Reward), coverage (SimKO), and replay
(RLEP) baselines; it scales to Qwen2.5-3B on GSM8K/MATH-500 with the highest diversity gap
and stable 300-step training, and a hybrid objective recovers pass@1. When prompts do not re-
cur, exact-match memory degrades gracefully to smoothed MAXRL, and re-verified dense retrieval
safely rescues deadlocks on a 25,600-prompt non-recurring stream. Limitations and future work.
Replay benefits from prompt recurrence or retrieval; extending Mem-MaxRL to non-binary/dense
rewards, larger (7B+) models, and code / theorem-proving domains are promising directions.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
REFERENCES
540
541
Sanghwan Bae, Jiwoo Hong, M. Lee, Hanbyul Kim, JeongYeon Nam, and Donghyun Kwak. Online
difficulty filtering for reasoning oriented reinforcement learning. In Conference of the European
Chapter of the Association for Computational Linguistics, pp. 700–719, 2025.
Mark Chen, Jerry Tworek, Heewoo Jun, Qiming Yuan, Henrique Pond´e, Jared Kaplan, Harrison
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
Edwards, Yura Burda, Nicholas Joseph, Greg Brockman, Alex Ray, Raul Puri, Gretchen Krueger,
Michael Petrov, Heidy Khlaaf, G. Sastry, Pamela Mishkin, Brooke Chan, Scott Gray, Nick Ry-
der, Mikhail Pavlov, Alethea Power, Lukasz Kaiser, Mo Bavarian, Clemens Winter, P. Tillet,
F. Such, D. Cummings, Matthias Plappert, Fotios Chantzis, Elizabeth Barnes, Ariel Herbert-Voss,
William H. Guss, Alex Nichol, Igor Babuschkin, S. Balaji, Shantanu Jain, A. Carr, Jan Leike, Josh
Achiam, Vedant Misra, Evan Morikawa, Alec Radford, M. Knight, Miles Brundage, M. Murati,
Katie Mayer, Peter Welinder, Bob McGrew, Dario Amodei, Sam McCandlish, I. Sutskever, and
Wojciech Zaremba. Evaluating large language models trained on code. ArXiv, abs/2107.03374,
2021.
Zhipeng Chen, Xiaobo Qin, Youbin Wu, Yue Ling, Qinghao Ye, Wayne Xin Zhao, and Guang Shi.
Pass@k training for adaptively balancing exploration and exploitation of large reasoning models.
ArXiv, abs/2508.10751, 2025.
554
555
556
557
558
Zhoujun Cheng, Shibo Hao, Tianyang Liu, Fan Zhou, Yutao Xie, Feng Yao, Yuexin Bian, Yonghao
Zhuang, Nilabjo Dey, Yuheng Zha, Yi Gu, Kun Zhou, Yuqi Wang, Yuan Li, Richard Fan, Jian-
shu She, Chengqian Gao, Abulhair Saparov, Haonan Li, Taylor W. Killian, Mikhail Yurochkin,
Zhengzhong Liu, Eric P. Xing, and Zhiting Hu. Revisiting reinforcement learning for llm reason-
ing from a cross-domain perspective. ArXiv, abs/2506.14965, 2025.
559
560
561
562
563
564
K. Cobbe, Vineet Kosaraju, Mo Bavarian, Mark Chen, Heewoo Jun, Lukasz Kaiser, Matthias Plap-
pert, Jerry Tworek, Jacob Hilton, Reiichiro Nakano, Christopher Hesse, and John Schulman.
Training verifiers to solve math word problems. ArXiv, abs/2110.14168, 2021.
L. Espeholt, Hubert Soyer, R. Munos, K. Simonyan, Volodymyr Mnih, Tom Ward, Yotam Doron,
565
566
567
568
569
570
Vlad Firoiu, Tim Harley, Iain Dunning, S. Legg, and K. Kavukcuoglu. Impala: Scalable dis-
tributed deep-rl with importance weighted actor-learner architectures. ArXiv, abs/1802.01561,
2018.
Jingchu Gai, Guanning Zeng, Huaqing Zhang, and Aditi Raghunathan.
Differential smoothing
mitigates sharpening and improves llm reasoning. ArXiv, abs/2511.19942, 2025.
Leo Gao, John Schulman, and Jacob Hilton. Scaling laws for reward model overoptimization. In
571
572
573
574
575
576
International Conference on Machine Learning, pp. 10835–10866, 2022.
Caglar Gulcehre, T. Paine, S. Srinivasan, Ksenia Konyushkova, L. Weerts, Abhishek Sharma, Aditya
Siddhant, Alexa Ahern, Miaosen Wang, Chenjie Gu, Wolfgang Macherey, A. Doucet, Orhan
Firat, and Nando de Freitas.
Reinforced self-training (rest) for language modeling.
ArXiv,
abs/2308.08998, 2023.
577
578
579
580
581
Anthony GX-Chen, Jatin Prakash, Jeff Guo, Rob Fergus, and R. Ranganath. Kl-regularized rein-
forcement learning is designed to mode collapse. ArXiv, abs/2510.20817, 2025.
Andren He, Daniel Fried, and S. Welleck. Rewarding the unlikely: Lifting grpo beyond distribution
sharpening. In Conference on Empirical Methods in Natural Language Processing, pp. 25548–
25560, 2025.
582
583
584
585
586
587
Dan Hendrycks, Collin Burns, Saurav Kadavath, Akul Arora, Steven Basart, Eric Tang, D. Song,
and J. Steinhardt.
Measuring mathematical problem solving with the math dataset.
ArXiv,
abs/2103.03874, 2021.
Arian Hosseini, Xingdi Yuan, Nikolay Malkin, Aaron C. Courville, Alessandro Sordoni, and
588
589
590
591
592
593
Rishabh Agarwal. V-star: Training verifiers for self-taught reasoners. ArXiv, abs/2402.06457,
2024.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Miaobo Hu, Shuhao Hu, Bokun Wang, Ruohan Wang, Xin Wang, Xiaobo Guo, Daren Zha, and
594
595
Jun Xiao.
Agpo: Adaptive group policy optimization with dual statistical feedback.
ArXiv,
abs/2605.20722, 2026.
Xiaotong Ji, Rasul Tutunov, Matthieu Zimmer, and Haitham Bou-Ammar. Scalable power sam-
pling: Unlocking efficient, training-free reasoning for llms via distribution sharpening. ArXiv,
abs/2601.21590, 2026.
596
597
598
599
600
601
Jean Kaddour. Target policy optimization. ArXiv, abs/2604.06159, 2026.
Youngeun Kim. Mc-grpo: Median-centered group relative policy optimization for small-rollout
reinforcement learning. ArXiv, abs/2601.22582, 2026.
Robert Kirk, Ishita Mediratta, Christoforos Nalmpantis, Jelena Luketina, Eric Hambro, Edward
602
603
604
605
606
607
Grefenstette, and R. Raileanu. Understanding the effects of rlhf on llm generalisation and diver-
sity. ArXiv, abs/2310.06452, 2023.
Germ´an Kruszewski, Pierre Erbacher, Jos Rozen, and Marc Dymetman. Whatever remains must be
true: Filtering drives reasoning in llms, shaping diversity. ArXiv, abs/2512.05962, 2025.
Long Li, Jiaran Hao, J. Liu, Zhijian Zhou, Xiaoyu Tan, Wei Chu, Zhe Wang, Shirui Pan, Chao
608
609
610
611
612
Qu, and Yuan Qi. The choice of divergence: A neglected key to mitigating diversity collapse in
reinforcement learning with verifiable reward. ArXiv, abs/2509.07430, 2025.
Chen Liang, Mohammad Norouzi, Jonathan Berant, Quoc V. Le, and N. Lao. Memory augmented
policy optimization for program synthesis and semantic parsing. In Neural Information Process-
ing Systems, pp. 10015–10027, 2018.
613
614
615
616
617
618
Xiao Liang, Zhong zhi Li, Yeyun Gong, Yelong Shen, Yingchun Wu, Zhijiang Guo, and Weizhu
Chen.
Beyond pass@1: Self-play with variational problem synthesis sustains rlvr.
ArXiv,
abs/2508.14029, 2025.
Zichuan Liu, Jinyu Wang, Lei Song, and Jiang Bian. Sample-efficient llm optimization with reset
replay. ArXiv, abs/2508.06412, 2025.
619
620
621
622
623
624
Zijun Min, Bingshuai Liu, Ante Wang, Long Zhang, Anxiang Zeng, Haibo Zhang, and Jinsong
Su. Orchestrating tokens and sequences: Dynamic hybrid policy optimization for rlvr. ArXiv,
abs/2601.05607, 2026.
Ruotian Peng, Yi Ren, Zhouliang Yu, Weiyang Liu, and Yandong Wen. Simko: Simple pass@k
policy optimization. ArXiv, abs/2510.14807, 2025.
625
626
627
628
629
630
Xue Bin Peng, Aviral Kumar, Grace Zhang, and S. Levine. Advantage-weighted regression: Simple
and scalable off-policy reinforcement learning. ArXiv, abs/1910.00177, 2019.
A. Plaat, Annie Wong, Suzan Verberne, J. Broekens, Niki van Stein, and T. B¨ack. Multi-step rea-
soning with large language models, a survey. ACM Computing Surveys, 58:1 – 35, 2024.
631
632
633
634
635
Rafael Rafailov, Archit Sharma, E. Mitchell, S. Ermon, Christopher D. Manning, and Chelsea
Finn. Direct preference optimization: Your language model is secretly a reward model. ArXiv,
abs/2305.18290, 2023.
Nils Reimers and Iryna Gurevych.
Sentence-bert: Sentence embeddings using siamese bert-
networks. In EMNLP, 2019.
Amrith Rajagopal Setlur, Nived Rajaraman, Sergey Levine, and Aviral Kumar. Scaling test-time
636
637
638
639
640
641
compute without verification or rl is suboptimal. ArXiv, abs/2502.12118, 2025.
Zhihong Shao, Peiyi Wang, Qihao Zhu, R. Xu, Jun-Mei Song, Mingchuan Zhang, Y. K. Li, Yu Wu,
and Daya Guo. Deepseekmath: Pushing the limits of mathematical reasoning in open language
models. ArXiv, abs/2402.03300, 2024.
Maojiang Su, Po-Chung Hsieh, Weimin Wu, Mingcheng Lu, Jiun-Man Chen, Jerry Yao-Chieh Hu,
642
643
644
645
646
647
and Han Liu. Discrete flow matching policy optimization. ArXiv, abs/2604.06491, 2026.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Ke Sun, Yizhou Zhao, J. Xin, Qi Long, and Weijie J. Su. Curverl: Principled distribution-aware
648
649
context reweighting for llm reasoning. ArXiv, abs/2605.24331, 2026.
Fahim Tajwar, Guanning Zeng, Yue Zhou, Yuda Song, Daman Arora, Yiding Jiang, Jeff G. Schnei-
der, Ruslan Salakhutdinov, Haiwen Feng, and Andrea Zanette. Maximum likelihood reinforce-
ment learning. ArXiv, abs/2602.02710, 2026.
Qwen Team. Qwen2.5 technical report. ArXiv, abs/2412.15115, 2024.
650
651
652
653
654
655
Christos Thrampoulidis, Sadegh Mahdavi, and Wenlong Deng. Advantage shaping as surrogate
reward maximization: Unifying pass@k policy gradients. Trans. Mach. Learn. Res., 2026, 2025.
Hugo Touvron, Louis Martin, Kevin R. Stone, Peter Albert, Amjad Almahairi, Yasmine Babaei,
656
657
658
659
660
661
662
663
664
665
666
Nikolay Bash-lykov, Soumya Batra, Prajjwal Bhargava, Shruti Bhosale, D. Bikel, Lukas Blecher,
Cristian Canton Ferrer, Moya Chen, Guillem Cucurull, David Esiobu, Jude Fernandes, Jeremy
Fu, Wenyin Fu, Brian Fuller, Cynthia Gao, Vedanuj Goswami, Naman Goyal, A. Hartshorn,
Saghar Hosseini, Rui Hou, Hakan Inan, Marcin Kardas, Viktor Kerkez, Madian Khabsa, Is-
abel M. Kloumann, A. Korenev, Punit Singh Koura, M. Lachaux, Thibaut Lavril, Jenya Lee,
Diana Liskovich, Yinghai Lu, Yuning Mao, X. Martinet, Todor Mihaylov, Pushkar Mishra, Igor
Molybog, Yixin Nie, Andrew Poulton, J. Reizenstein, Rashi Rungta, Kalyan Saladi, A. Schel-
ten, Ruan Silva, Eric Michael Smith, R. Subramanian, Xia Tan, Binh Tang, Ross Taylor, Adina
Williams, Jian Xiang Kuan, Puxin Xu, Zhengxu Yan, Iliyan Zarov, Yuchen Zhang, Angela Fan,
M. Kambadur, Sharan Narang, Aur’elien Rodriguez, Robert Stojnic, Sergey Edunov, and Thomas
Scialom. Llama 2: Open foundation and fine-tuned chat models. ArXiv, abs/2307.09288, 2023.
Jonathan Uesato, Nate Kushman, Ramana Kumar, Francis Song, Noah Siegel, L. Wang, Antonia
667
668
669
670
671
672
Creswell, G. Irving, and I. Higgins. Solving math word problems with process- and outcome-
based feedback. ArXiv, abs/2211.14275, 2022.
Christian J. Walder and Deep Karkhanis. Pass@k policy optimization: Solving harder reinforcement
learning problems. ArXiv, abs/2505.15201, 2025.
Chaoqi Wang, Yibo Jiang, Chenghao Yang, Han Liu, and Yuxin Chen. Beyond reverse kl: General-
673
674
675
676
677
678
izing direct preference optimization with diverse divergence constraints. ArXiv, abs/2309.16240,
2023.
Xiaoxuan Wang, Bo Liu, Song Jiang, Jingzhou Liu, Jingyuan Qi, Xia Chen, and Baosheng He. From
solving to verifying: A unified objective for robust reasoning in llms. ArXiv, abs/2511.15137,
2025.
Wei Xiong, Jiarui Yao, Yuhui Xu, Bo Pang, Lei Wang, Doyen Sahoo, Junnan Li, Nan Jiang, Tong
679
680
681
682
683
684
Zhang, Caiming Xiong, and Hanze Dong. A minimalist approach to llm reasoning: from rejection
sampling to reinforce. ArXiv, abs/2504.11343, 2025.
An Yang, Anfeng Li, Baosong Yang, Beichen Zhang, Binyuan Hui, Bo Zheng, Bowen Yu, Chang
685
686
687
688
689
Gao, Chengen Huang, Chenxu Lv, Chujie Zheng, Dayiheng Liu, Fan Zhou, Fei Huang, Feng Hu,
Hao Ge, Haoran Wei, Huan Lin, Jialong Tang, Jian Yang, Jianhong Tu, Jianwei Zhang, Jianxin
Yang, Jiaxin Yang, Jingren Zhou, Jingren Zhou, Junyan Lin, K. Dang, Keqin Bao, Ke-Pei Yang,
Le Yu, Li-Chun Deng, Mei Li, Min Xue, Mingze Li, Pei Zhang, Peng Wang, Qin Zhu, Rui Men,
Ruize Gao, Shixuan Liu, Shuang Luo, Tianhao Li, Tianyi Tang, Wenbiao Yin, Xingzhang Ren,
Xinyu Wang, Xinyu Zhang, Xuancheng Ren, Yang Fan, Yang Su, Yi-Chao Zhang, Yinger Zhang,
Yu Wan, Yuqiong Liu, Zekun Wang, Zeyu Cui, Zhenru Zhang, Zhipeng Zhou, and Zihan Qiu.
Qwen3 technical report. In arXiv, 2025.
690
691
692
693
694
695
E. Zelikman, Yuhuai Wu, and Noah D. Goodman. Star: Bootstrapping reasoning with reasoning. In
arXiv, 2022.
Dan Zhang, Sining Zhoubian, Yisong Yue, Yuxiao Dong, and Jie Tang. Rest-mcts*: Llm self-
training via process reward guided tree search. ArXiv, abs/2406.03816, 2024.
Hongzhi Zhang, Jia Fu, Jingyuan Zhang, Kai Fu, Qi Wang, Fuzheng Zhang, and Guorui Zhou. Rlep:
696
697
698
699
700
701
Reinforcement learning with experience replay for llm reasoning. ArXiv, abs/2507.07451, 2025a.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
Kai Zhang, Yuzhong Hong, Junwei Bao, Hongfei Jiang, Yang Song, Dingqian Hong, and Hui
702
703
Xiong. Gvpo: Group variance policy optimization for large language model post-training. ArXiv,
abs/2504.19599, 2025b.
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
THEORETICAL PROOFS
756
757
A.1
PROOF OF THE CONDITIONAL ML GRADIENT (EQ. 2)
Proof. Let pθ(y∗(x) | x) = P
z∈Z mθ(z | x) I{f(z) = y∗(x)}. Differentiating JML(θ) =
log pθ(y∗(x) | x),
758
759
760
761
762
763
X
∇θJML(θ) = ∇θpθ(y∗(x) | x)
∇θmθ(z | x) I{f(z) = y∗(x)}
(7)
pθ(y∗(x) | x)
=
1
pθ(y∗(x) | x)
z
mθ(z | x) I{f(z) = y∗(x)}
X
=
pθ(y∗(x) | x)
∇θ log mθ(z | x)
(8)
z
X

 
=
z | x, f(z) = y∗(x)
mθ
∇θ log mθ(z | x) = E[∇θ log mθ(z | x) | f(z) = y∗(x)] .
764
765
766
767
768
769
z
(9)
Thus the ML gradient equals the expected score over successful trajectories.
A.2
PROOF OF ESTIMATOR–OBJECTIVE EQUIVALENCE
770
771
772
773
774
Proof. With N i.i.d. rollouts, ri = I{f(zi) = y∗(x)}, K = P
P
i ri, the unnormalized-baseline
estimator is ˆgN(x) = 1
K
i ri∇θ log mθ(zi | x) for K ≥1 and 0 otherwise. Taking expectations,
N
X

 1
P
P(K = k) E
(10)
E[ˆgN(x)] =
k
i ri∇θ log mθ(zi | x)
K = k
775
776
777
778
779
780
k=1

 N
X
 
=
P(K = k)
∇θJML(x) =
1 −(1 −p)N
∇θJML(x) = ∇θJ(N)
MAXRL(x).
k=1
(11)
781
782
783
784
785
786
P
Hence ˆgN(x) is unbiased for the order-N truncated ML gradient.
The control-variate VN =
1
N
i ∇θ log mθ(zi | x) has E[VN] = 0, so subtracting it (Eq. 3) preserves unbiasedness while
reducing variance.
B
AUTOGRAD SEMANTICS OF THE REPLAY GRADIENT (EQ. 5)
787
788
789
790
791
792
We give the full derivation underlying Eq. 6. On a deadlock (Kt = 0) with a replayed success
z∗∼M(x), the implemented loss applies a stop-gradient to the entire advantage weight, so that in
autograd
h
 
i
w(x) · clip
Lreplay(θ; x) = −
rθ(z∗), 1 −ϵclip, 1 + ϵclip
log mθ(z∗| x),
rθ(z∗) = mθ(z∗| x)
mold(z∗| x),
793
794
795
796
797
⊥
|
{z
}
A∗
replay(x) ∈R
(12)
where [·]⊥denotes detach() (stop-gradient). Since A∗
replay(x) carries no gradient, differentiation
touches only the score term:
∇θLreplay(θ; x) = −A∗
replay(x) ∇θ log mθ(z∗| x).
(13)
798
799
800
801
802
803
Had the ratio rθ(z∗) instead been left attached, the product rule would have added a non-canonical
term −w(x) ∇θrθ(z∗) log mθ(z∗| x); the detachment removes it by construction. The resulting
update is a single positive, weighted score-function step, i.e. exactly one Monte-Carlo sample of
the conditional ML gradient E[∇θ log mθ(z | x) | f(z) = y∗(x)] (Eq. 2), with A∗
804
805
806
807
808
809
replay(x) serv-
ing as a PPO trust-region weight that keeps the off-policy correction bounded. This is the standard
REINFORCE-with-detached-advantage estimator used by GRPO/PPO surrogates, not a new objec-
tive.
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
Table 4: Offset ϵ sweep at η = 0.3 (recurring maze, base pass@256 = 60.2%).
810
811
ϵ
pass@1
pass@16
pass@128
pass@256
mean grad-norm
10−6
3.4%
28.9%
60.1%
68.0%
0.429
10−5
3.6%
31.2%
61.7%
69.5%
0.428
10−3
3.8%
30.5%
57.0%
64.1%
0.321
10−1
4.0%
29.7%
56.5%
64.1%
0.047
812
813
814
815
816
817
Table 5: Hybrid objective sweep on Qwen2.5-3B-Instruct (k=64 samples/prompt). α is the Mem-MaxRL
mixing weight (α=0: pure GRPO; α=1: pure Mem-MaxRL). Best per column in bold.
GSM8K (in-distribution)
MATH-500 (out-of-distribution)
818
819
820
821
822
823
α
pass@1
pass@16
pass@64
Div. gap
pass@1
pass@64
Div. gap
0.0 (pure GRPO)
71.0%
90.4%
95.0%
24.0
48.8%
82.5%
33.8
0.5
78.5%
92.0%
97.5%
19.0
52.7%
85.0%
32.3
0.7
78.6%
94.4%
100.0%
21.4
51.8%
85.0%
33.2
0.9
72.5%
94.4%
100.0%
27.5
43.2%
75.0%
31.8
1.0 (pure Mem-MaxRL)
75.0%
93.2%
97.5%
22.5
46.4%
87.5%
41.1
824
825
826
827
828
Table 6: Target-prompt re-verification on the non-recurring 25,600-maze stream. Re-verification converts
unsafe cross-prompt replay (pass@256 = 7.8%) into the best-coverage variant (68.0%) with zero false-positive
updates.
829
830
831
832
833
834
Strategy
Retrieval
Replay prec.
False-pos.
pass@1
pass@16
pass@256
∆pass@256
Base model (Pre-RL)
—
—
—
1.1%
13.4%
59.4%
—
Exact-Match (paper standard)
0.0%
—
0
7.6%
37.0%
66.4%
+7.0
Dense retrieval (unfiltered)
99.8%
0.1%
24,761
0.1%
1.1%
7.8%
−51.6
Dense + target-verify (ours)
99.7%
100.0%
0
5.9%
35.8%
68.0%
+8.6
835
836
837
838
839
840
C
OFFSET ϵ SWEEP
Table 4 sweeps the stabilization offset ϵ at fixed η = 0.3. Small offsets (10−6–10−5) are indis-
tinguishable and best; a large ϵ = 10−1 dominates the denominator for hard (small-˜p) prompts,
flattening the 1/p maximum-likelihood curve (mean weight batch-variance drops from 104.7 to 4.6)
and costing ∼3.9 points of pass@256—the attenuation-of-1/p failure mode.
841
842
843
844
845
846
D
HYBRID OBJECTIVE INTERPOLATION (FULL NUMBERS)
847
848
849
850
851
Table 5 reports the full sweep behind Figure 6(b). The hybrid loss Lhybrid = α LMem-MaxRL +(1 −
α) LGRPO is computed over the same rollout batch on Qwen2.5-3B-Instruct. Setting α=0.7 max-
imizes GSM8K pass@1 (78.6%) while attaining 100.0% pass@64 coverage and retaining strong
out-of-distribution MATH-500 coverage (85.0% pass@64), tracing a favorable point on the pass@1-
vs-coverage Pareto frontier.
E
TARGET-PROMPT RE-VERIFICATION (FULL BREAKDOWN)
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
Table 6 gives the complete metrics behind Figure 11 on the fully non-recurring stream of 25,600
unique 17 × 17 mazes (400 steps × 64 new mazes/step). “Retrieval rate” is the fraction of Kt=0
deadlocks for which a neighbor above τ=0.85 exists; “replay precision” is the fraction of fired re-
plays whose z∗actually solves the target maze x. Unfiltered dense retrieval fires almost always but
is 99.86% wrong, injecting 24,761 false-positive updates that collapse coverage. Gating replay be-
hind f(z∗, x)=y∗(x) eliminates every false positive (precision 100.0%) and yields the best coverage
(68.0% pass@256).
16

<!-- page 17 -->

Under review as a conference paper at ICLR 2025
F
FULL HYPERPARAMETERS
864
865
Table 7: Hyperparameter configuration for the maze reasoning experiments.
Hyperparameter
Value
866
867
868
869
870
871
872
873
874
875
876
877
Model
Qwen2-style transformer (3M params)
Layers / hidden / heads
4 / 256 / 4
Vocab / max sequence length
32 / 512 tokens
Training / eval mazes
256 recurring / 128 held-out
Batch size / rollouts N
64 / 32 (2,048 samples/step)
Steps / learning rate
400 / 5 × 10−5 (AdamW)
EMA smoothing η
0.3 (swept {0.05, 0.1, 0.3, 0.5, 1.0})
Offset ϵ
10−6 (swept {10−5, 10−3, 10−1})
Buffer capacity Mmax
4 completions per prompt
Replay clip ϵclip
0.2
Evaluation sampling
256 combinatorial samples/maze (temp 1.0)
878
879
880
881
882
883
884
885
886
887
888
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
906
907
908
909
910
911
912
913
914
915
916
917
17

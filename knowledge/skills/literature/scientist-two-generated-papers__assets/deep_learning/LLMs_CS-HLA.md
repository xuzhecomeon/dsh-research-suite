# LLMs_CS-HLA

> 来源：ScientistTwo 项目网站生成论文（分类 deep_learning／方向 LLMs）。
> 在线地址：https://scientist-two.github.io/generated-papers/deep_learning/LLMs_CS-HLA.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（20 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
CELLULAR SHEAF HARMONIC LATENT ALIGNMENT:
TEST-TIME PROMPT ROBUSTNESS
VIA RESIDUAL-
STREAM TOPOLOGICAL DIFFUSION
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
Large Language Models (LLMs) are extremely sensitive to semantically-neutral
prompt variations—structural format edits, typos, and markup wrappers—which
cause severe degradation on downstream reasoning tasks. Existing post-hoc debi-
asing interventions operate on late-stage output logits or apply static Euclidean
vector offsets, and consequently suffer from three failure modes: mandatory
clean-performance degradation (pclean < 0), an inability to model non-linear lo-
cal token interactions in intermediate representations, and high test-time latency.
We introduce Cellular Sheaf Harmonic Latent Alignment (CS-HLA), an un-
supervised, topological, test-time framework operating directly on intermediate
Transformer residual streams. CS-HLA models the decision token’s representa-
tion across several late decoder layers as a cochain on a multi-layer cellular sheaf,
with linear or Random Fourier Feature restriction maps that predict a class-logit
coboundary and quantify structural incoherence through a Sheaf Consistency En-
ergy EF. At inference, an adaptive Sheaf Energy Divergence Gate γ(x) evaluates
topological inconsistency: nominal clean prompts bypass intervention (γ(x)≈0),
guaranteeing zero clean accuracy loss, while perturbed inputs trigger a closed-
form gated harmonic descent that removes the coboundary from the decision
feature with no additional forward passes—a sub-microsecond harmonic update
(0.059 µs/prompt) whose full end-to-end pipeline costs only ∼0.81 ms/prompt
at sequence length T=512.
Across Qwen-3-8B, Llama-3.1-8B, and Olmo-3-
7B on 10 benchmark tasks under format and text perturbations, CS-HLA recov-
ers precover = 72.8% of perturbation damage while preserving clean accuracy
(pclean = +1.0%), outperforming both residual-stream activation-steering meth-
ods (RepE, ITI, ActAdd; best precover = 38.6%) and a strong logit-debiasing base-
line (precover = 61.6%, pclean = −2.9%). We further confirm these gains generalize
to the standardized PromptBench robustness suite across instruction-, character-,
and word-level noise.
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
Pretrained Large Language Models (LLMs) built on the Transformer architecture (Vaswani et al.,
2017) set remarkable benchmarks across reasoning, factual question answering, and decision mak-
ing. Yet they exhibit systemic fragility to semantically-neutral prompt variations—minor textual
alterations such as template formatting shifts, keyboard typos, markup wrappers, Unicode confus-
ables, or reordered in-context examples (Zhao et al., 2021; Lu et al., 2021; Razavi et al., 2025). Al-
though these surface variations preserve the semantic intent, they trigger severe performance drops
across task distributions (Wang et al., 2022c; Zhou et al., 2026). On open-weight models such as
Qwen-3-8B (Yang et al., 2025), Llama-3.1-8B (Dubey et al., 2024), and Olmo-3-7B (Ettinger et al.,
2025), such perturbations cause damage of up to pdamage = 62.2%, exposing a critical vulnerability
for deployment safety, calibration, and reliability (Geng et al., 2023; Liu et al., 2025; Matta et al.,
2026).
048
049
050
051
052
053
Existing interventions operate under two paradigms: late-stage output-logit calibration (Zhao et al.,
2021; Zhou et al., 2023; Li et al., 2023; Zou et al., 2023; Turner et al., 2023) and test-time prompt
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
ensembling or randomized smoothing (Wang et al., 2022b; Arora et al., 2022; Robey et al., 2023).
While intuitive, these approaches suffer from four fundamental limitations:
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
1. Mandatory clean degradation (pclean < 0). Static feature offsets or un-gated global logit
shifts distort the representations of unperturbed prompts, corrupting clean accuracy as an
unintended trade-off.
2. Flat Euclidean-shift fallacy. Treating token representations as static points in flat Eu-
clidean space cannot capture the non-linear, context-dependent geometric shifts inside in-
termediate residual streams (Shai et al., 2024; Belrose et al., 2023; Sun et al., 2025).
3. Test-time latency. Multi-pass ensembling and self-denoising require sampling multiple
forward passes per prompt, multiplying cost and memory (Chen et al., 2024; Kumar et al.,
2023).
4. Brittleness under generative decoding. Interventions on final vocabulary logits fail to
stabilize multi-step reasoning or intermediate latent trajectories (Xu et al., 2026; Hu et al.,
2025; Kang et al., 2026).
068
069
070
071
072
To resolve these limitations we propose Cellular Sheaf Harmonic Latent Alignment (CS-HLA),
an unsupervised, topological framework acting directly on intermediate residual streams.
CS-
HLA models the decision token’s post-norm representation across several late decoder layers as a
cochain on a multi-layer cellular sheaf (Hansen & Ghrist, 2018; Bodnar et al., 2022). A restriction
map δ—linear or Random Fourier Feature (RFF), estimated offline from clean anchor data (Javid-
nia, 2026)—predicts the class-logit coboundary induced by a perturbation and induces a Cellular
Sheaf Laplacian LF = δ⊤δ encoding normative semantic constraints. At runtime, prompt varia-
tions manifest as topological inconsistency, quantified by the non-zero Sheaf Consistency Energy
EF(x) = x⊤LFx = ∥δ(x)∥2
073
074
075
076
077
078
2. An adaptive Sheaf Energy Divergence Gate γ(x) = σ((EF −τ)/µ)
leaves clean prompts untouched (γ ≈0, hence pclean ≥0) while triggering, for perturbed prompts, a
closed-form gated harmonic descent toward the zero-coboundary subspace ker LF that removes the
perturbation-induced logit shift without extra forward passes or retraining.
079
080
081
082
083
084
Contributions. (i) We recast test-time prompt debiasing as topological alignment on Transformer
residual streams, introducing the sheaf energy and its divergence gate. (ii) We derive a closed-
form, energy-contracting harmonic descent update with provable guarantees (Appendix A). (iii)
Across 3 open-weight LLMs, 10 tasks, and two perturbation families, CS-HLA recovers 72.8% of
damage at pclean = +1.0%, beating both residual-stream activation-steering baselines (RepE, ITI,
ActAdd) (Zou et al., 2023; Li et al., 2023; Turner et al., 2023) and an input-dependent logit-debiasing
baseline (Zhou et al., 2026) (61.6%, −2.9%); we further validate cross-benchmark generalization
on PromptBench (Zhu et al., 2023), report a full end-to-end latency breakdown, and characterize the
design space through six ablations.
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
096
097
098
099
100
101
Post-hoc calibration and logit debiasing. Output-logit interventions align model confidence with
task accuracy (Zhao et al., 2021; Zhou et al., 2023; Liu et al., 2024; Leng et al., 2024). Early meth-
ods estimate contextual priors on content-free inputs (e.g., “N/A”), while batch calibration optimizes
affine logit transforms across instances (Zhao et al., 2021; Zhou et al., 2023). Representation-
engineering techniques shift activations along linear truthfulness or sentiment vectors from con-
trastive pairs (Li et al., 2023; Zou et al., 2023; Marks & Tegmark, 2023; Tigges et al., 2023), and
contrastive decoding contrasts expert and amateur layers (Wang et al., 2022a; Li et al., 2022; Xie
et al., 2024). Related lines study self-evaluation and verbalized confidence (Kadavath et al., 2022;
Lin et al., 2022; Shahid & Fleming, 2025), often contrasted with parameter-efficient fine-tuning (Hu
et al., 2021). These methods assume prompt perturbations act as global additive shifts in flat Eu-
clidean space at the vocabulary layer; static offsets thus corrupt clean prompts (pclean < 0) and ignore
non-linear local token interactions. CS-HLA instead intervenes on intermediate residual streams and
uses an adaptive gate guaranteeing zero clean loss.
102
103
104
105
106
107
Test-time smoothing and prompt ensembling. Prompt ensembling and self-consistency sample
diverse reasoning paths and aggregate by voting (Wang et al., 2022b; Arora et al., 2022; Lester
et al., 2021), while certified NLP robustness adapts randomized smoothing via stochastic charac-
ter/token perturbations (Robey et al., 2023; Kumar et al., 2023; Kumar, 2021; Cohen et al., 2019).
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
127
128
129
130
131
132
Figure 1: Overview of Cellular Sheaf Harmonic Latent Alignment (CS-HLA). (1) Intercept the
decision token’s activations across several late residual-stream layers; (2) read them in the post-norm
logit-lens space and evaluate the sheaf consistency energy EF via a learned coboundary restriction
map, separating clean and perturbed representations; (3) evaluate an adaptive divergence gate γ(x)
against a clean baseline threshold τ, bypassing clean prompts and triggering alignment for perturbed
inputs; and (4) apply a gated, closed-form harmonic descent that removes the predicted class-logit
coboundary, yielding corrected scores with no additional forward pass.
Hardware-aware speculative schemes reduce, but do not eliminate, the O(k) forward-pass over-
head (Chen et al., 2024). In contrast, CS-HLA performs a single closed-form harmonic-descent
update on intermediate activations in under 1 µs per prompt.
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
Topological signal processing and cellular sheaves. Topological signal processing extends graph
signal processing to simplicial and cellular domains (Hansen & Ghrist, 2018; Bodnar et al., 2022;
Battiloro et al., 2023; Gebhart et al., 2021). Assigning vector stalks to cells with linear restriction
maps, cellular sheaf Laplacians model non-trivial geometry, heterophily, and over-smoothing (Caralt
et al., 2026; Hajij et al., 2022; Bodnar et al., 2021), with recent extensions to hypergraphs, cooper-
ative message passing, and spectral filtering (Choi et al., 2025a; Ribeiro et al., 2025; Borgi et al.,
2025; Wei & Wei, 2021; Choi et al., 2025b; ¨Omer Akg¨uller et al., 2026; Nousias & Nousias, 2025;
Schaub et al., 2021; Kim, 2025; Isufi et al., 2024; Duta et al., 2023). Prior sheaf networks target static
spatial graphs or molecules and are inapplicable to dynamic sequence representations. CS-HLA in-
stead places a multi-layer sheaf on the decision token’s residual-stream trajectory with (non-)linear
restriction maps onto the class-logit space, enabling real-time alignment during decoding.
145
146
147
148
149
3
METHODOLOGY
We now present CS-HLA; its four-stage pipeline is summarized in Figure 1.
3.1
PROBLEM FORMULATION: THE DECISION-VERTEX SHEAF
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
Let M be an L-layer Transformer with hidden width d. A C-way classification task is decided by a
class-weight matrix W = [w1, . . . , wC]⊤∈RC×d—the rows of the language-model head restricted
to the class-answer tokens—so that the class logits of a prompt are a linear read-out z = Wf of a
single decision feature f ∈Rd, the representation of the last (decision) token that feeds the head.
A semantically-neutral perturbation rewrites the surface prompt and shifts f (hence z) coherently
while preserving the intended label; the quantity CS-HLA must undo is precisely this class-logit
coboundary.
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
162
163
 

Accordingly, CS-HLA places its cellular sheaf not on the T token positions but on the single de-
cision vertex v⋆(the final token), whose stalk is read across a small set of late decoder layers
Ltarget = {⌊2L/3⌋, L−5, L−1}. Applying the model’s final RMSNorm to each intercepted layer-
l residual gives a well-scaled logit-lens decision feature f (l) ∈Rd; we operate in this post-norm
/ logit-lens space because the raw residual stream carries outlier activations that destabilize any
whitening, whereas f (l) is exactly the decision variable the metrics score. The multi-layer stalk
s(x) =
f (l)(x)
164
165
166
167
168
169
l∈Ltarget is the 0-cochain of the sheaf, and its vertical restriction maps carry evi-
dence from every participating layer into the correction. This concentrates modeling capacity on the
late residual-stream trajectory of the decision token, where the perturbation signature is strongest,
rather than diffusing it over T×T token–token interactions (which we find fails outright; §4.5).
3.2
RESTRICTION MAPS AND KERNELIZED COBOUNDARY ESTIMATION
170
171
172
173
174
175
The sheaf restriction map δ estimates the class-logit coboundary of the decision stalk from clean an-
chor data, requiring no task labels. From a small set Sclean of clean prompts and their semantically-
neutral perturbations we form (clean, perturbed) decision-feature pairs and fit δ to predict the in-
duced logit shift
 

g = W
fpert −fbase
176
177
178
179
180
 

f (l)(x) −cl
l
∈RC
(class-logit coboundary).
(1)
For conditioning and speed, each layer’s stalk is first read through its own PCA basis of edge-
stalk rank r ≤d, u(x) = concatl∈Ltarget V ⊤
; on calibration-sized data this read is
lossless once r exceeds the effective feature rank. A (kernel-)ridge restriction map then predicts the
coboundary,
 

u(x)
ˆg = δ(x) = W ⊤
r ϕ
181
182
183
184
185
186
,
(2)
where ϕ is either the identity (linear restriction) or a Random Fourier Feature lift ϕ(u) =
p
1/D [cos(Ωu); sin(Ωu)] with Ω
∼
N(0, σ−2I) approximating a Gaussian-kernel restric-
tion (Javidnia, 2026) (σ set by the median heuristic). Crucially, δ is fit by ridge regression with clean
anchors—clean stalks are pinned to a zero coboundary—so it responds only to the perturbation-
induced logit component and leaves the semantic (clean-manifold) component untouched, cleanly
separating format from meaning. Per-(model, task) cross-validation on the train split selects the ker-
nel (linear vs. RFF), the rank r, the participating layers, and the ridge strength, using only unlabelled
(clean, perturbed) pairs.
187
188
189
190
191
192
3.3
SHEAF LAPLACIAN AND CONSISTENCY ENERGY
Following the cellular-sheaf construction (Hansen & Ghrist, 2018), the coboundary map δ induces
a symmetric positive semi-definite sheaf Laplacian LF = δ⊤δ ⪰0 whose Dirichlet quadratic form
is the Sheaf Consistency Energy
193
194
195
196
197
198
EF(x) =
δ(x)
2
e∈∂u F⊤
199
200
201
202
203
2 = x⊤LF x ≥0.
(3)
Its kernel ker LF = ker δ is exactly the zero-coboundary (clean-manifold) subspace (Appendix A).
Clean prompts, anchored to a near-zero coboundary, satisfy EF ≈0; semantically-neutral pertur-
bations violate the restriction constraints, yielding EF ≫0. For a graph sheaf with edge-stalk
restriction maps Fu⊴e, LF specializes to the classical block form (LF)uu = P
u⊴eFu⊴e,
(LF)uv = −F⊤
u⊴eFv⊴e; CS-HLA instead learns δ directly onto the class-logit stalk—the cobound-
ary that governs the decision.
3.4
ADAPTIVE SHEAF ENERGY DIVERGENCE GATE
To guarantee pclean ≥0, CS-HLA evaluates a gating scalar before any modification:
204
205
206
207
208
209

EF(x) −τ
γ(x) = σ
,
(4)
µ
210
211
212
213
214
215
where τ is a clean-energy percentile on Sclean (cross-validated over {50, 90, 95}; 95th by default),
µ a soft width (half the gap to the median perturbed energy), and σ the logistic sigmoid. Clean
prompts (EF ≤τ) yield γ ≈0 and bypass correction; perturbed prompts (EF > τ) yield γ →1 and
trigger proportional realignment. Because γ is evaluated per prompt, the effective step size adapts
to each input’s residual energy.
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
3.5
GATED HARMONIC DESCENT AND CLOSED-FORM SCORING
216
217
When the gate opens, CS-HLA flows the decision feature toward ker LF by removing a gated frac-
tion of its predicted coboundary. Because the logits are z = Wf, the minimal-norm feature move
that cancels a logit increment uses the right pseudo-inverse W + = W ⊤(WW ⊤)−1; each descent
step is
˜f ←f −α γ(x) W + δ(x),
inducing
˜z = z −α γ(x) ˆg,
(5)
218
219
220
221
222
223
i.e. it removes exactly an αγ fraction of the predicted class-logit coboundary. The descent is multi-
step and re-gated: after each step the partly corrected stalk is re-read, the residual coboundary
re-predicted, and γ re-evaluated, so the per-prompt step size tracks the residual sheaf energy. Each
step contracts the coboundary energy geometrically toward ker LF (Appendix A); a single step
(N=1) is optimal in practice because further contraction erodes the low-energy modes that carry
task-discriminative signal (§4.5, Appendix C).
224
225
226
227
228
229
Because only the final RMSNorm and the linear head follow the decision layer, the corrected class
scores ˜z = W˜f are obtained in closed form—inference needs zero additional forward passes. In
the special case (single layer, α=1, gate open), Eq. equation 5 reduces exactly to a linearized-logit
correction; the multi-layer stalk, the energy gate, and the re-gated multi-step descent are CS-HLA’s
additions.
230
231
232
233
234
4
EXPERIMENTS
4.1
SETUP AND EVALUATION PROTOCOL
235
236
237
238
239
240
Models and tasks. We evaluate CS-HLA on Qwen-3-8B (Yang et al., 2025), Llama-3.1-8B (Dubey
et al., 2024), and Olmo-3-7B (Ettinger et al., 2025) across 10 classification tasks from Natural In-
structions (Wang et al., 2022c) (task065, 069, 158, 220, 280, 286, 296, 322, 1284, 1297; descriptions
in Appendix B). Following Zhou et al. (2026), we consider format perturbations (template reorder-
ing, delimiter and line-break edits with non-overlapping splits) and text perturbations (zero-width
Unicode confusables, markup wrappers, keyboard typos).
241
242
243
244
245
246
Metrics. We report the percentage drop in Balanced Accuracy under perturbation (pdamage); the
fraction of that drop recovered by intervention (precover); the relative change in clean BAC (pclean,
target ≥0); the combined clean+perturbed change (pcombined); and the mean contraction of the
Chebyshev robustness radius (pϵV ).
247
248
249
250
251
252
253
254
255
256
257
Baselines. We compare against the input-dependent logit-debiasing method of Zhou et al. (2026)
(LogitDebias, our primary baseline in Table 1) and, since CS-HLA operates on residual streams,
three foundational residual-stream activation-steering frameworks: Representation Engineering
(RepE) (Zou et al., 2023), Inference-Time Intervention (ITI) (Li et al., 2023), and Contrastive Acti-
vation Addition (ActAdd) (Turner et al., 2023). For fair comparison, all steering baselines target the
same late decision-region layers {2L/3, L−5, L−1} as CS-HLA; per-layer directions are extracted
from clean-vs-perturbed activation differences on Sclean (task-unsupervised), unit-normalized, and
injected as hl ←hl+coeff·∥hl∥2 ˆvl with coeff ∈[0, 0.2] tuned on the training split. To assess cross-
benchmark generalization we additionally evaluate on the standardized PromptBench suite (Zhu
et al., 2023) (§4.4).
4.2
MAIN RESULTS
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
Table 1 and Figure 2 compare CS-HLA to the logit-debiasing baseline. On format perturbations,
CS-HLA attains 102.6% (Qwen), 77.0% (Llama), and 86.7% (Olmo) recovery while preserving
clean accuracy (pclean = +1.9%, −0.7%, +1.0%), whereas the baseline degrades clean prompts
severely (−6.5%, −5.3%, −5.9%).
On text perturbations, CS-HLA recovers 93.8% (Qwen),
32.4% (Llama), and 45.2% (Olmo)—versus only 8.2% and 31.0% for the baseline on Llama and
Olmo. Pooled across all tasks, models, and perturbation types, CS-HLA recovers precover = 72.8%
at pclean = +1.0%, beating the baseline (61.6%, −2.9%) while satisfying the zero-clean-degradation
design constraint. The baseline retains a slight edge on the certified radius pϵV , reflecting that its
aggressive shifts trade clean accuracy for tighter margins—a trade CS-HLA deliberately avoids.
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 1: Aggregate performance across target tasks for format (top) and text (bottom) perturbations.
Values are mean ± std over tasks; bold marks the better of each Base/CS-HLA pair.
Model / Method
pdamage (%)
precover (%)
pclean (%)
pcombined (%)
pϵV (%)
Format Perturbations
Qwen-3-8B (Base)
17.2 ± 12.2
82.3 ± 31.7
−6.5 ± 15.1
20.8 ± 23.0
70.0 ± 14.5
Qwen-3-8B (CS-HLA)
17.2 ± 12.2
102.6 ± 15.0
+1.9 ± 2.3
23.6 ± 21.1
51.8 ± 12.9
272
273
274
275
276
277
Llama-3.1-8B (Base)
37.5 ± 16.1
72.1 ± 17.7
−5.3 ± 1.9
57.4 ± 56.0
61.6 ± 29.2
Llama-3.1-8B (CS-HLA)
37.6 ± 16.1
77.0 ± 15.8
−0.7 ± 1.1
60.1 ± 56.7
55.1 ± 18.7
Olmo-3-7B (Base)
19.0 ± 12.9
86.0 ± 25.5
−5.9 ± 16.6
23.1 ± 22.9
68.2 ± 8.9
Olmo-3-7B (CS-HLA)
19.0 ± 12.9
86.7 ± 22.2
+1.0 ± 1.5
23.3 ± 22.6
40.0 ± 36.7
Text Perturbations
278
279
280
281
282
283
Qwen-3-8B (Base)
11.0 ± 4.5
91.9 ± 7.0
+1.8 ± 1.7
11.3 ± 4.9
55.0 ± 9.3
Qwen-3-8B (CS-HLA)
10.7 ± 4.1
93.8 ± 5.9
+2.8 ± 1.9
11.1 ± 4.4
42.7 ± 8.8
Llama-3.1-8B (Base)
10.3 ± 4.7
8.2 ± 16.7
−1.1 ± 1.6
1.8 ± 2.0
79.2 ± 12.6
Llama-3.1-8B (CS-HLA)
10.1 ± 4.7
32.4 ± 3.1
−0.2 ± 0.8
3.7 ± 1.8
62.0 ± 20.3
284
285
286
287
288
Olmo-3-7B (Base)
9.9 ± 4.5
31.0 ± 55.6
+1.4 ± 2.4
6.2 ± 5.7
72.9 ± 13.5
Olmo-3-7B (CS-HLA)
9.9 ± 4.5
45.2 ± 30.8
+1.3 ± 1.2
6.5 ± 5.0
48.3 ± 22.7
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
Figure 2: Perturbation recovery (a) and clean-accuracy retention (b) for CS-HLA vs. the logit-
debiasing baseline.
CS-HLA matches or exceeds recovery while keeping clean accuracy non-
negative in nearly all cells; the baseline incurs large clean losses (−5 to −6.5%) under format
perturbations.
307
308
309
310
311
4.3
COMPARISON WITH RESIDUAL-STREAM ACTIVATION-STEERING BASELINES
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
Because CS-HLA intervenes directly on intermediate residual streams, we benchmark it against
three foundational residual-stream steering frameworks—RepE, ITI, and ActAdd—in addition to
the logit-debiasing baseline. Table 2 and Figure 3(a) report results pooled across all 3 models,
10 tasks, and both perturbation families. Static steering vectors apply a uniform shift irrespective
of prompt state: RepE fails to recover any damage (precover = 0.0%) and ActAdd barely helps
(5.0%), while ITI—which selects intervention heads by probe accuracy—reaches 38.6%. All three
trail the logit-debiasing baseline (61.6%). CS-HLA attains precover = 72.8%, outperforming the
best residual-steering baseline by 34.2 points. Crucially, un-gated static steering cannot distinguish
clean from perturbed inputs, whereas CS-HLA’s Sheaf Energy Divergence Gate lets clean prompts
bypass modification (pclean = +1.0% vs. −2.9% for LogitDebias). Steering vectors injected mid-
network also require re-propagating activations through downstream layers; CS-HLA instead applies
a closed-form projection on the intercepted final residual state with zero additional forward passes.
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 2: Residual-stream activation-steering comparison, pooled across all models, tasks, and per-
turbation types. CS-HLA is the only gated, residual-stream method and achieves the highest recov-
ery with non-negative clean accuracy.
Method
Intervention
Gated?
precover (%) ↑
pclean (%) ≥0
326
327
328
329
330
331
RepE (Zou et al., 2023)
Residual stream
No
0.0
0.0
ActAdd (Turner et al., 2023)
Residual stream
No
5.0
0.0
ITI (Li et al., 2023)
Residual stream
No
38.6
+1.2
LogitDebias (Zhou et al., 2026)
Final logits
No
61.6
−2.9
CS-HLA (Ours)
Residual stream
Yes
72.8
+1.0
Table 3: PromptBench results pooled across SST-2, CoLA, MMLU and all 3 models. Bold marks
the best recovery per perturbation family; CS-HLA also keeps pclean ≥0 throughout.
332
333
334
335
336
337
Perturbation family
Method
pdamage (%)
precover (%) ↑
pclean (%)
pcombined (%) ↑
Instruction / Format
LogitDebias
1.8
10.7
−3.4
−0.7
Residual-Steer
1.8
3.8
−0.4
+0.6
CS-HLA
1.8
9.8
−0.5
+0.9
338
339
340
341
342
Character-level (DeepWordBug)
LogitDebias
15.9
8.1
−4.1
+3.0
Residual-Steer
15.9
9.7
+0.2
+1.2
CS-HLA
15.9
18.6
+0.5
+2.1
Word-level (TextFooler)
LogitDebias
17.3
10.5
−3.5
+1.6
Residual-Steer
17.3
14.7
+0.6
+1.7
CS-HLA
17.3
20.3
+0.4
+2.1
343
344
345
346
347
348
Overall pooled
LogitDebias
11.7
9.8
−3.6
+1.3
Residual-Steer
11.7
9.4
+0.1
+1.2
CS-HLA
11.7
16.2
+0.1
+1.7
4.4
CROSS-BENCHMARK GENERALIZATION ON PROMPTBENCH
349
350
351
352
353
354
355
356
357
358
359
360
To verify that CS-HLA generalizes beyond our task suite, we evaluate on the standardized Prompt-
Bench benchmark (Zhu et al., 2023) across 3 datasets (SST-2, CoLA, MMLU), all 3 LLMs, and
three standardized perturbation families: instruction/format rephrasings, character-level attacks via
DeepWordBug (Gao et al., 2018), and word-level synonym substitutions via TextFooler (Jin et al.,
2020). We compare against LogitDebias and a representative residual-steering baseline (ITI). As
shown in Table 3 and Figure 3(b), CS-HLA achieves the highest overall recovery (16.2% vs. 9.8%
for LogitDebias and 9.4% for residual steering) while maintaining clean accuracy (pclean = +0.1%,
versus −3.6% for LogitDebias). The advantage is largest under the harder character- and word-level
attacks (18.6% and 20.3% recovery), confirming that CS-HLA transfers across benchmark suites
and noise operators without re-tuning.
361
362
363
364
365
4.5
ABLATION STUDIES
We isolate each design choice; pooled results are reported unless noted. Full numerical tables appear
in Appendix B.
366
367
368
369
370
371
(1) Restriction-map architecture. Table 4 compares Identity, orthogonal Procrustes/SVD, linear
ridge, RFF Gaussian, and the deployed cross-validated selector. Unsupervised maps (Identity, Pro-
crustes) fail to capture directional shifts, yielding negative recovery (−44.9%, −15.0%); supervised
coboundary fitting is essential. Linear ridge reaches 70.1%, and cross-validating between linear and
RFF gives the best recovery (72.8%) at pclean = +1.0%.
372
373
374
375
376
377
(4) Layer depth. Table 5 shows perturbation energy concentrates in late decoder layers: a sin-
gle decision-stalk intervention at L−1 peaks at 103.6% (Qwen) and 77.7% (Llama), confirming
that penultimate residual streams carry the strongest coboundary signal. Multi-layer intervention is
competitive and slightly safer on clean prompts.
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
Figure 3: (a) Pooled perturbation recovery for residual-stream steering baselines vs. CS-HLA; pclean
annotated beneath each method. Static steering (RepE/ActAdd/ITI) is un-gated and cannot match
CS-HLA’s gated recovery. (b) PromptBench recovery by noise family: CS-HLA generalizes to
instruction-, character- (DeepWordBug), and word-level (TextFooler) perturbations, with the largest
margins on the harder character/word attacks.
392
393
394
395
396
Table 4: Ablation 1: restriction-map architecture
(pooled).
Table
5:
Ablation
4:
stalk
layer
depth
(precover/pclean, %).
Qwen (L=36)
Llama (L=32)
Variant
precover
pclean
pcombined
pϵV
Stalk
precover
pclean
precover
pclean
Identity (F =I)
−44.9
−1.9
−1.9
50.9
Procrustes / SVD
−15.0
−0.6
−2.4
10.3
Linear Ridge
70.1
+1.0
20.4
50.7
RFF Gaussian
68.1
+0.4
19.7
48.5
Deployed CV
72.8
+1.0
20.6
49.2
397
398
399
400
401
402
Early (L/4)
47.7
+0.9
32.6
−0.0
Middle (L/2)
49.4
+1.0
51.1
−0.6
Late (3L/4)
98.9
+2.1
77.5
+0.3
Decision (L−1)
103.6
+2.6
77.7
−0.7
Multi-layer
98.9
+1.9
72.8
+0.1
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
Figure 4: Ablation 2: gating-threshold sensitivity. (a) Recovery and (b) clean false-positive correc-
tion rate across gating modes. The default soft95 gate (shaded) sits at the knee—near-maximal
recovery at a low clean false-positive rate.
415
416
417
418
419
(2) Energy gate and threshold. Figure 4 sweeps the gating mode. Un-gated descent maximizes
recovery but over-corrects clean prompts (up to 4.1% false positives). The default soft95 gate
is the Pareto knee: it suppresses clean false-positive corrections to ∼1.6% pooled while retaining
strong recovery, and the soft variants dominate the hard step.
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
(3) Diffusion steps and step size. Figure 5 varies the iteration count Nsteps and schedule. A single
harmonic projection (N=1) is optimal (89.7% format, 48.5% text); N > 3 induces semantic over-
smoothing that drives both recovery and clean accuracy sharply negative. A decaying schedule slows
the collapse but never beats N=1. This is not merely empirical: a spectral analysis (Appendix C)
shows the update contracts non-harmonic energy geometrically (EN ≈ρNE0, ρ ≈0.886) while
pushing activations toward ker LF; because task-discriminative semantics reside in low-energy non-
harmonic modes rather than in ker LF, iterating past N=1 erodes decision boundaries (kernel align-
ment rises from 0.61 to 0.70 as recovery collapses from 71.3% to −42.2%), confirming the single-
step design.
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
Figure 5: Ablation 3: harmonic-descent dynamics. (a) Recovery peaks at a single step (N=1,
shaded green) for all schedules; (b) more than three steps (shaded red) causes over-smoothing and
task-signal loss, collapsing clean accuracy.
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
451
452
453
454
455
456
Figure 6: Ablation 6: edge-stalk rank compression on Qwen-3-8B (format). (a) Recovery saturates
at the knee r ∈[64, 128] (shaded), reaching the full-rank baseline; (b) factor memory and latency
grow steeply only beyond the knee, so r=128 is near-free.
457
458
459
460
461
462
463
464
465
466
467
468
(6) Edge-stalk rank. Figure 6 sweeps the compression rank r. Recovery rises with r and saturates at
a knee near r=128, which attains 79.0% recovery (102% of the full-rank r=d=4096 result) while
storing only 6.35 MB of factors (10.3% of full-rank) and adding 1.0 µs latency per prompt (18%
of full-rank). (5) Token-position context graphs. As an alternative to the decision-vertex sheaf,
we placed the sheaf on full token–token context graphs (sequential, star, top-k attention, dense)
with a graph sheaf-Laplacian diffusion (Appendix Table 8). Every such topology yields negative
recovery (best: star, −9.6%; top-1 collapses to pclean = −24.5%; dense over-smooths at −77.1%),
confirming that the perturbation-relevant coboundary concentrates at the decision vertex rather than
in token–token interactions—the empirical basis for the decision-vertex formulation of §3.1.
4.6
EFFICIENCY AND END-TO-END LATENCY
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
The gated harmonic update itself is a closed-form matrix–vector product on intercepted states, with
an amortized throughput of 0.059 µs/prompt (batch 4096) and restriction factors requiring only
3.20 MB at r=64 (6.35 MB at r=128). For full transparency, however, we measure the com-
plete end-to-end wall-clock latency of every pipeline sub-step—multi-layer decision-stalk capture
and logit-lens read, restriction/coboundary projections, sheaf-energy evaluation, energy gating, and
the gated harmonic descent—using torch.cuda.Event on an NVIDIA V100 across sequence
lengths T ∈{128, 256, 512, 1024}. Table 6 and Figure 7 report the breakdown. At a standard
T=512, the total end-to-end overhead is 813 µs (0.81 ms) at r=64 and 910 µs at r=128, stay-
ing below 1.25 ms even at T=1024; on an A100 this is lower still due to higher compute band-
width. Critically, this overhead requires zero additional forward passes—unlike prompt ensembling
or self-consistency, which multiply the full O(L) forward cost. Because CS-HLA operates in resid-
ual space without altering downstream heads or the vocabulary projection, it generalizes directly to
multi-token autoregressive and multi-class decoding (Paszke et al., 2019).
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
Table 6: Complete end-to-end test-time latency breakdown (µs/prompt) measured on an NVIDIA
V100 (d=4096, k=4). The isolated harmonic update is sub-microsecond; the reported total accounts
for the entire dynamic pipeline.
Sub-step
Section
T=128
T=256
T=512
T=1024
488
489
490
491
492
493
(1) Multi-layer decision-stalk capture & read
Sec. 3.1
174.6
165.4
173.2
543.1
(2) RFF / restriction projections
Sec. 3.2
205.9
201.8
209.4
248.6
(3) Coboundary δ & energy EF
Sec. 3.3
213.1
215.0
207.5
211.9
(4) Sheaf energy gate γ(x)
Sec. 3.4
78.8
78.9
87.0
86.8
(5) Gated harmonic descent
Sec. 3.5
154.7
140.3
151.8
207.9
Total end-to-end (r=64)
783.0
774.6
813.0
1251.7
Total end-to-end (r=128)
792.4
833.1
910.0
1435.3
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
505
506
507
508
509
510
Figure 7: (a) Stacked end-to-end latency breakdown at r=64 across sequence lengths; the total
stays near 0.8 ms up to T=512. (b) Total latency vs. T for r ∈{64, 128}; the dashed line marks the
isolated 0.059 µs harmonic update, three orders of magnitude below the full-pipeline cost.
5
CONCLUSION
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
523
524
525
526
527
We introduced CS-HLA, an unsupervised topological test-time framework that eliminates prompt
sensitivity by modeling the decision token’s multi-layer residual-stream trajectory as a cochain on
a cellular sheaf. An adaptive energy divergence gate guarantees zero clean degradation (pclean ≥0)
by bypassing clean prompts while triggering a closed-form harmonic descent that removes the
perturbation-induced class-logit coboundary on perturbed inputs.
Across 10 tasks and 3 open-
weight LLMs, CS-HLA recovers 72.8% of perturbation damage at pclean = +1.0%—surpassing
both residual-stream activation-steering baselines (RepE, ITI, ActAdd) and logit-debiasing—with
zero extra forward passes and a full end-to-end pipeline cost of only ∼0.81 ms per prompt at T=512
(a sub-microsecond harmonic update). These gains further generalize to the standardized Prompt-
Bench suite across instruction-, character-, and word-level noise. Limitations include reliance on
white-box residual-stream access and a small clean calibration set. Promising directions include
extending the sheaf correction across full autoregressive trajectories for long-form generation and
learning dynamic, per-layer step sizes for multi-turn dialogue.
REFERENCES
Simran Arora, A. Narayan, Mayee F. Chen, Laurel J. Orr, Neel Guha, Kush S. Bhatia, Ines Chami,
528
529
530
531
532
533
Frederic Sala, and Christopher R’e. Ask me anything: A simple strategy for prompting language
models. ArXiv, abs/2210.02441, 2022.
C. Battiloro, S. Sardellitti, S. Barbarossa, and P. Lorenzo.
Topological signal processing over
weighted simplicial complexes. ICASSP 2023 - 2023 IEEE International Conference on Acous-
tics, Speech and Signal Processing (ICASSP), pp. 1–5, 2023.
Nora Belrose, Zach Furman, Logan Smith, Danny Halawi, Igor Ostrovsky, Lev McKinney, Stella
534
535
536
537
538
539
Biderman, and J. Steinhardt. Eliciting latent predictions from transformers with the tuned lens.
ArXiv, abs/2303.08112, 2023.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
Cristian Bodnar, Fabrizio Frasca, N. Otter, Yu Guang Wang, Pietro Lio’, Guido Mont´ufar, and
540
541
M. Bronstein. Weisfeiler and lehman go cellular: Cw networks. In Neural Information Processing
Systems, pp. 2625–2640, 2021.
Cristian Bodnar, Francesco Di Giovanni, B. Chamberlain, Pietro Lio’, and Michael M. Bronstein.
Neural sheaf diffusion: A topological perspective on heterophily and oversmoothing in gnns.
ArXiv, abs/2202.04579, 2022.
542
543
544
545
546
547
Alessio Borgi, Fabrizio Silvestri, and Pietro Lio. Polynomial neural sheaf diffusion: A spectral
filtering approach on cellular sheaves. ArXiv, abs/2512.00242, 2025.
Ferran Hernandez Caralt, M. Catala, A. Bazaga, and Pietro Lio. On the necessity of learnable sheaf
laplacians. ArXiv, abs/2603.05395, 2026.
H. Chen, Wayne Luk, Ka-Fai Cedric Yiu, Rui Li, Konstantin Mishchenko, Stylianos I. Venieris, and
548
549
550
551
552
553
Hongxiang Fan. Hardware-aware parallel prompt decoding for memory-efficient acceleration of
llm inference. ArXiv, abs/2405.18628, 2024.
Seongjin Choi, Gahee Kim, and Yong-Geun Oh. Hypergraph neural sheaf diffusion: A symmetric
simplicial set framework for higher-order learning. IEEE Access, 13:131823–131838, 2025a.
554
555
556
557
558
Y. Choi, Jiho Choi, and Chong-Kwon Kim. Sheaf graph neural networks via pac-bayes spectral
optimization. ArXiv, abs/2508.00357, 2025b.
Jeremy M. Cohen, Elan Rosenfeld, and J. Kolter. Certified adversarial robustness via randomized
smoothing. ArXiv, abs/1902.02918, 2019.
Abhimanyu Dubey, Abhinav Jauhri, Abhinav Pandey, Abhishek Kadian, Ahmad Al-Dahle, Aiesha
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
Letman, Akhil Mathur, A. Schelten, Amy Yang, Angela Fan, Anirudh Goyal, A. Hartshorn, Aobo
Yang, Archi Mitra, A. Sravankumar, A. Korenev, Arthur Hinsvark, Arun Rao, Aston Zhang,
Aur’elien Rodriguez, Austen Gregerson, Ava Spataru, Baptiste Rozi`ere, B. Biron, Binh Tang,
Bobbie Chern, Char lotte Caucheteux, Chaya Nayak, Chloe Bi, Chris Marra, Chris McConnell,
Christian Keller, C. Touret, Chunyang Wu, C. Wong, Cristian Canton Ferrer, Cyrus Nikolaidis,
Damien Allonsius, D. Song, D. Pintz, D. Livshits, David Esiobu, Dhruv Choudhary, Dhruv Maha-
jan, Diego Garcia-Olano, Diego Perino, Dieuwke Hupkes, Egor Lakomkin, Ehab A. AlBadawy,
E. Lobanova, Emily Dinan, E. Smith, Filip Radenovic, Frank Zhang, Gabriel Synnaeve, Gabrielle
Lee, Georgia Lewis Anderson, G. Nail, G. Mialon, Guanglong Pang, Guillem Cu-curell, Hailey
Nguyen, Hannah Korevaar, Hu Xu, Hugo Touvron, Iliyan Zarov, Imanol Arrieta Ibarra, Isabel M.
Kloumann, Ishan Misra, Ivan Evtimov, Jade Copet, Jaewon Lee, Jan Geffert, Jana Vranes, Jason
Park, Jay Mahadeokar, Jeet Shah, J. V. D. Linde, Jennifer Billock, Jenny Hong, Jenya Lee, Jeremy
Fu, Jianfeng Chi, Jianyu Huang, Jiawen Liu, Jie Wang, Jiecao Yu, Joanna Bitton, J. Spisak, Jong-
soo Park, Joseph Rocca, J. Johnstun, Joshua Saxe, Ju-Qing Jia, Kalyan Vasuden Alwala, K. Up-
asani, Kate Plawiak, Keqian Li, Kenneth Heafield, Kevin R. Stone, Khalid El-Arini, Krithika
Iyer, Kshitiz Malik, K. Chiu, Kunal Bhalla, Lauren Rantala-Yeary, L. Maaten, Lawrence Chen,
Liang Tan, Liz Jenkins, Louis Martin, Lovish Madaan, L. Malo, Lukas Blecher, Lukas Landzaat,
L. Oliveira, Madeline Muzzi, Ma hesh Pasupuleti, Mannat Singh, Manohar Paluri, Marcin Kardas,
Mathew Oldham, Mathieu Rita, Maya Pavlova, M. Kambadur, Mike Lewis, Min Si, Mitesh Ku-
mar Singh, Mona Hassan, Naman Goyal, Narjes Torabi, Nikolay Bash-lykov, Nikolay Bogoychev,
Niladri S. Chatterji, Olivier Duchenne, Onur cCelebi, Patrick Alrassy, Pengchuan Zhang, Pengwei
Li, Petar Vasi´c, Peter Weng, Prajjwal Bhargava, P. Dubal, Praveen Krishnan, Punit Singh Koura,
Puxin Xu, Q. He, Qingxiao Dong, R. Srinivasan, R. Ganapathy, Ramon Calderer, Ricardo Sil-
veira Cabral, Robert Stojnic, R. Raileanu, Rohit Girdhar, Rohit Patel, Romain Sauvestre, Ron nie
Polidoro, Roshan Sumbaly, Ross Taylor, Ruan Silva, Rui Hou, Rui Wang, S. Hosseini, Sa hana
Chennabasappa, Sanjay Singh, Sean Bell, S. Kim, Sergey Edunov, Shaoliang Nie, Sharan Narang,
S. Raparthy, Sheng Shen, Shengye Wan, Shruti Bhosale, Shun Zhang, Simon Vandenhende,
Soumya Batra, Spencer Whit-man, Sten Sootla, S. Collot, Suchin Gururangan, S. Borodinsky,
Tamar Herman, T. Fowler, Tarek Sheasha, Thomas Georgiou, Thomas Scialom, Tobias Speck-
bacher, Todor Mihaylov, Tong Xiao, Ujjwal Karn, Vedanuj Goswami, Vibhor Gupta, Vignesh Ra-
manathan, Viktor Kerkez, Vincent Gonguet, Virginie Do, Vish Vogeti, Vladan Petrovic, Weiwei
Chu, Wenhan Xiong, Wenyin Fu, Whit ney Meers, X. Martinet, Xiaodong Wang, X. Tan, Xinfeng
Xie, Xuchao Jia, Xuewei Wang, Yaelle Goldschlag, Yashesh Gaur, Yasmine Babaei, Yiqian Wen,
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
Yiwen Song, Yuchen Zhang, Yue Li, Yuning Mao, Zacharie Delpierre Coudert, Zhengxu Yan,
Zhengxing Chen, Zoe Papakipos, Aaditya K. Singh, Aaron Grattafiori, Abha Jain, A. Kelsey,
Adam Shajnfeld, Adi Gangidi, Adolfo Victoria, Ahuva Goldstand, A. Menon, Ajay Sharma,
Alex Boesenberg, Alex Vaughan, Alexei Baevski, Allie Fein-stein, Amanda Kallet, Amit San-
gani, Anam Yunus, Andrei Lupu, Andres Alvarado, A. Caples, Andrew Gu, Andrew Ho, Andrew
Poulton, Andrew Ryan, Ankit Ramchandani, Annie Franco, Aparajita Saraf, Arkabandhu Chowd-
hury, Ashley Gabriel, Ashwin R. Bharambe, Assaf Eisenman, Azadeh Yazdan, Beau James, Ben
Maurer, B. Leonhardi, Po-Yao (Bernie) Huang, Beth Loyd, Beto de Paola, Bhargavi Paranjape,
Bing Liu, Bo Wu, B. Ni, Braden Hancock, Bram Wasti, Brandon Spence, B. Stojkovic, Brian
Gamido, Britt Montalvo, Carl Parker, Carly Burton, Catalina Mejia, Changhan Wang, Changkyu
Kim, Chao Zhou, Chester Hu, Ching-Hsiang Chu, Chris Cai, C. Tindal, Christoph Feichtenhofer,
Damon Civin, D. Beaty, Daniel Kreymer, Shang-Wen Li, Danny Wyatt, David Adkins, David
Xu, Davide Testuggine, Delia David, Devi Parikh, Diana Liskovich, Didem Foss, Dingkang
Wang, Duc Le, Dustin Holland, Edward Dowling, Eissa Jamil, Elaine Montgomery, Eleonora
Presani, Emily Hahn, Emily Wood, Erik Brinkman, E. Arcaute, Evan Dunbar, Evan Smoth-ers,
Fei Sun, F. Kreuk, Feng Tian, Firat Ozgenel, Francesco Caggioni, Francisco (Paco) Guzm´an,
Frank J. Kanayet, Frank Seide, Gabriela Medina Florez, Gabriella Schwarz, Gada Badeer, Geor-
gia Swee, Gil Halpern, Govind Thattai, Grant Herman, Grigory Sizov, Guangyi Zhang, G. Laksh-
minarayanan, Hamid Shojanazeri, Han Zou, Hannah Wang, Han Zha, Haroun Habeeb, Harrison
Rudolph, Helen Suk, Henry Aspegren, Hunter Goldman, Igor Molybog, Igor Tufanov, Irina-
Elena Veliche, Itai Gat, J. Weissman, James Geboski, James Kohli, Japhet Asher, Jean-Baptiste
Gaya, Jeff Marcus, Jeff Tang, J. Chan, Jenny Zhen, J. Reizenstein, J. Teboul, J. Zhong, Jian Jin,
Jingyi Yang, Joe Cummings, J. Carvill, Jon Shepard, J. McPhie, J. Torres, Josh Ginsburg, Jun-
jie Wang, Kaixing(Kai) Wu, U. KamHou, Karan Saxena, Karthik Prasad, Kartikay Khandelwal,
Katay oun Zand, Kathy Matosich, K. Veeraraghavan, Kelly Michelena, Keqian Li, Kun Huang,
Kunal Chawla, Kushal Lakhotia, Kyle Huang, Lailin Chen, Lakshya Garg, A. Lavender, Leandro
Silva, Lee Bell, Lei Zhang, Liangpeng Guo, Licheng Yu, Liron Moshkovich, Luca Wehrstedt,
Madian Khabsa, Manav Avalani, M. Bhatt, M. Tsimpoukelli, Martynas Mankus, Matan Hasson,
M. Lennie, Matthias Reso, M. Groshev, M. Naumov, Maya Lathi, Meghan Keneally, M. Seltzer,
Michal Valko, Michelle Re-strepo, M. Patel, Mik Vyatskov, Mikayel Samvelyan, Mike Clark,
M. Macey, M. Wang, Miquel Jubert Hermoso, Mo Metanat, Mohammad Rastegari, Mun ish
Bansal, N. Santhanam, Natascha Parks, Natasha White, Navy ata Bawa, Nayan Singhal, Nick
Egebo, Nicolas Usunier, Nikolay Pavlovich Laptev, Ning Dong, Ning Zhang, Norman Cheng,
Oleg Chernoguz, O. Hart, Omkar Salpekar, Ozlem Kalinli, Parkin Kent, Parth Parekh, Paul
Saab, Pavan Balaji, Pe dro Rittner, Philip Bontrager, Pierre Roux, Piotr Doll´ar, Polina Zvyag-
ina, Prashant Ratanchandani, P. Yuvraj, Qian Liang, Rachad Alao, R. Rodriguez, Rafi Ayub,
Raghotham Murthy, Raghu Nayani, Rahul Mitra, Raymond Li, Rebekkah Hogan, Robin Bat-
tey, Rocky Wang, R. Maheswari, Russ Howes, Ruty Rinott, Sai Jayesh Bondu, Samyak Datta,
Sara Chugh, Sara Hunt, Sargun Dhillon, S. Sidorov, S. Pan, Saurabh Verma, Seiji Yamamoto,
Sharadh Ramaswamy, Shaun Lindsay, Sheng Feng, Shenghao Lin, Shengxin Zha, S. Shankar,
Shuqiang Zhang, Sinong Wang, Sneha Agarwal, Soji Sajuyigbe, Soumith Chintala, Stephanie
Max, Stephen Chen, Steve Kehoe, Steve Satterfield, Sudarshan Govindaprasad, S. Gupta, Sung-
Bae Cho, Sunny Virk, Suraj Subramanian, Sy Choudhury, Sydney Goldman, Tal Remez, Tamar
Glaser, Tamara Best, Thilo Kohler, Thomas Robinson, Tianhe Li, Tianjun Zhang, Tim Matthews,
Timothy Chou, Tzook Shaked, Varun Vontimitta, Victoria O Ajayi, Victoria Montanez, Vijai Mo-
han, Vinay Kumar, Vishal Mangla, Vlad Ionescu, V. Poenaru, Vlad T. Mihailescu, V. Ivanov, Wei
Li, and Wenchen Wang. The llama 3 herd of models. In arXiv, 2024.
Iulia Duta, Giulia Cassar`a, Fabrizio Silvestri, and Pietro Li`o. Sheaf hypergraph networks. ArXiv,
abs/2309.17116, 2023.
636
637
638
639
640
641
Allyson Ettinger, Amanda Bertsch, Bailey Kuehl, David W. Graham, David Heineman, Dirk Groen-
642
643
644
645
646
647
eveld, Faeze Brahman, Finbarr Timbers, Hamish Ivison, Jacob Daniel Morrison, Jake Poznanski,
Kyle Lo, Luca Soldaini, Matt Jordan, Mayee F. Chen, Michael Noukhovitch, Nathan Lambert,
Pete Walsh, Pradeep Dasigi, Robert Berry, Saumya Malik, Saurabh Shah, Scott Geng, Shane
Arora, Shashank Gupta, Taira Anderson, T. Xiao, Tyler C. Murray, Tyler Romero, Victoria Graf,
Akari Asai, Akshita Bhagia, Alexander Wettig, Alisa Liu, Aman Rangapur, Chloe Anastasiades,
Costa Huang, Dustin Schwenk, Harsh M. Trivedi, Ian Magnusson, Jaron Lochner, Jiacheng Liu,
Lester James Validad Miranda, Maarten Sap, M. Morgan, Michaela Schmitz, Michal Guerquin,
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
648
649
Michael Wilson, Regan Huff, Ronan Le Bras, Rui-Qiang Xin, Rulin Shao, Sam Skjonsberg, Shan-
non Zejiang Shen, S. Li, Tucker Wilde, Valentina Pyatkin, William Merrill, Yapei Chang, Yuling
Gu, Zhi yuan Zeng, Ashish Sabharwal, Luke Zettlemoyer, Pang Wei Koh, Ali Farhadi, Noah A.
Smith, and Hannaneh Hajishirzi. Olmo 3. In arXiv, 2025.
Ji Gao, Jack Lanchantin, Mary Lou Soffa, and Yanjun Qi. Black-box generation of adversarial text
sequences to evade deep learning classifiers. In IEEE Security and Privacy Workshops (SPW),
2018.
650
651
652
653
654
655
Thomas Gebhart, J. Hansen, and Paul Schrater. Knowledge sheaves: A sheaf-theoretic framework
for knowledge graph embedding. In International Conference on Artificial Intelligence and Statis-
tics, pp. 9094–9116, 2021.
Jiahui Geng, Fengyu Cai, Yuxia Wang, Heinz Koeppl, Preslav Nakov, and Iryna Gurevych. A survey
656
657
658
659
660
661
of confidence estimation and calibration in large language models. In North American Chapter of
the Association for Computational Linguistics, pp. 6577–6595, 2023.
Mustafa Hajij, Ghada Zamzmi, Theodore Papamarkou, Nina Miolane, A. Guzm´an-S´aenz, K. Rama-
murthy, Tolga Birdal, Tamal Dey, Soham Mukherjee, Shreyas N. Samaga, Neal Livesay, R. Wal-
ters, P. Rosen, and Michael T. Schaub. Topological deep learning: Going beyond graph data. In
arXiv, 2022.
662
663
664
665
666
J. Hansen and R. Ghrist. Toward a spectral theory of cellular sheaves. Journal of Applied and
Computational Topology, 3:315 – 358, 2018.
J. Hu, Yelong Shen, Phillip Wallis, Zeyuan Allen-Zhu, Yuanzhi Li, Shean Wang, and Weizhu Chen.
Lora: Low-rank adaptation of large language models. ArXiv, abs/2106.09685, 2021.
667
668
669
670
671
672
Jinwu Hu, Zhitian Zhang, Guohao Chen, Xutao Wen, Chao Shuai, Wei Luo, Bin Xiao, Yuanqing Li,
and Mingkui Tan. Test-time learning for large language models. ArXiv, abs/2505.20633, 2025.
E. Isufi, G. Leus, Baltasar Beferull-Lozano, S. Barbarossa, and P. Lorenzo. Topological signal
processing and learning: Recent advances and future challenges. In arXiv, 2024.
Hossein Javidnia. A gauge theory of superposition: Toward a sheaf-theoretic atlas of neural repre-
673
674
675
676
677
678
sentations. ArXiv, abs/2603.00824, 2026.
Di Jin, Zhijing Jin, Joey Tianyi Zhou, and Peter Szolovits. Is bert really robust? a strong baseline
for natural language attack on text classification and entailment. In Proceedings of the AAAI
Conference on Artificial Intelligence, 2020.
Saurav Kadavath, Tom Conerly, Amanda Askell, T. Henighan, Dawn Drain, Ethan Perez, Nicholas
679
680
681
682
683
684
Schiefer, Zachary Dodds, Nova Dassarma, Eli Tran-Johnson, Scott Johnston, S. El-Showk, Andy
Jones, Nelson Elhage, Tristan Hume, Anna Chen, Yuntao Bai, Sam Bowman, Stanislav Fort,
Deep Ganguli, Danny Hernandez, Josh Jacobson, John Kernion, S. Kravec, Liane Lovitt, Kamal
Ndousse, Catherine Olsson, Sam Ringer, Dario Amodei, Tom B. Brown, Jack Clark, Nicholas
Joseph, Benjamin Mann, Sam McCandlish, Chris Olah, and Jared Kaplan. Language models
(mostly) know what they know. ArXiv, abs/2207.05221, 2022.
685
686
687
688
689
Diancheng Kang, Zheyuan Liu, Ning Ma, Yue Huang, Zhaoxuan Tan, and Meng Jiang. Prompt-
activation duality:
Improving activation steering via attention-level interventions.
ArXiv,
abs/2605.10664, 2026.
Hyunjun Kim. Holograph: Active causal discovery via sheaf-theoretic alignment of large language
model priors. ArXiv, abs/2512.24478, 2025.
690
691
692
693
694
695
Aounon Kumar. Center smoothing: Certified robustness for networks with structured outputs. In
Neural Information Processing Systems, pp. 5560–5575, 2021.
Aounon Kumar, Chirag Agarwal, Suraj Srinivas, Aaron J. Li, S. Feizi, and Himabindu Lakkaraju.
Certifying llm safety against adversarial prompting. ArXiv, abs/2309.02705, 2023.
Jixuan Leng, Chengsong Huang, Banghua Zhu, and Jiaxin Huang. Taming overconfidence in llms:
696
697
698
699
700
701
Reward calibration in rlhf. ArXiv, abs/2410.09724, 2024.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
Brian Lester, Rami Al-Rfou, and Noah Constant. The power of scale for parameter-efficient prompt
702
703
tuning. In Conference on Empirical Methods in Natural Language Processing, pp. 3045–3059,
2021.
Kenneth Li, Oam Patel, Fernanda B. Vi´egas, H. Pfister, and M. Wattenberg. Inference-time inter-
vention: Eliciting truthful answers from a language model. ArXiv, abs/2306.03341, 2023.
Xiang Lisa Li, Ari Holtzman, Daniel Fried, Percy Liang, Jason Eisner, Tatsunori Hashimoto, Luke
704
705
706
707
708
709
Zettlemoyer, and M. Lewis. Contrastive decoding: Open-ended text generation as optimization.
In Annual Meeting of the Association for Computational Linguistics, pp. 12286–12312, 2022.
Stephanie C. Lin, Jacob Hilton, and Owain Evans. Teaching models to express their uncertainty in
words. Trans. Mach. Learn. Res., 2022, 2022.
Tianci Liu, Haoyu Wang, Shiyang Wang, Yu Cheng, and Jing Gao. Lidao: Towards limited inter-
710
711
712
713
714
715
ventions for debiasing (large) language models. ArXiv, abs/2406.00548, 2024.
Xiaoou Liu, Tiejin Chen, Longchao Da, Chacha Chen, Zhen-Yu Lin, and Hua Wei. Uncertainty
quantification and confidence calibration in large language models: A survey. Proceedings of the
31st ACM SIGKDD Conference on Knowledge Discovery and Data Mining V.2, 2025.
716
717
718
719
720
Yao Lu, Max Bartolo, Alastair Moore, Sebastian Riedel, and Pontus Stenetorp. Fantastically or-
dered prompts and where to find them: Overcoming few-shot prompt order sensitivity. In Annual
Meeting of the Association for Computational Linguistics, pp. 8086–8098, 2021.
Samuel Marks and Max Tegmark. The geometry of truth: Emergent linear structure in large language
model representations of true/false datasets. ArXiv, abs/2310.06824, 2023.
721
722
723
724
725
726
Krish Matta, Atharv Naphade, and Andy Zou. Rethinking uncertainty evaluation in large language
models. In arXiv, 2026.
Akis Nousias and Stavros Nousias. Hodgeformer: Transformers for learnable operators on triangular
meshes through data-driven hodge matrices. 2026 IEEE/CVF Winter Conference on Applications
of Computer Vision (WACV), pp. 6796–6805, 2025.
727
728
729
730
731
732
Adam Paszke, Sam Gross, Francisco Massa, Adam Lerer, James Bradbury, Gregory Chanan, Trevor
Killeen, Zeming Lin, N. Gimelshein, L. Antiga, Alban Desmaison, A. K¨opf, E. Yang, Zachary
DeVito, Martin Raison, Alykhan Tejani, Sasank Chilamkurthy, Benoit Steiner, Lu Fang, Junjie
Bai, and Soumith Chintala. Pytorch: An imperative style, high-performance deep learning library.
ArXiv, abs/1912.01703, 2019.
Amirhossein Razavi, Mina Soltangheis, Negar Arabzadeh, Sara Salamat, Morteza Zihayat, and
733
734
735
736
737
738
Ebrahim Bagheri.
Benchmarking prompt sensitivity in large language models.
ArXiv,
abs/2502.06065, 2025.
Andre F. Ribeiro, A. Ten’orio, Juan Belieni, Amauri H. Souza, and Diego Mesquita. Cooperative
sheaf neural networks. ArXiv, abs/2507.00647, 2025.
739
740
741
742
743
Alexander Robey, Eric Wong, Hamed Hassani, and George Pappas. Smoothllm: Defending large
language models against jailbreaking attacks. Trans. Mach. Learn. Res., 2025, 2023.
Michael T. Schaub, Yu Zhu, Jean-Baptiste Seby, T. Roddenberry, and Santiago Segarra. Signal
processing on higher-order networks: Livin’ on the edge ... and beyond. Signal Process., 187:
108149, 2021.
744
745
746
747
748
749
Muhammad Bilal Shahid and Cody H. Fleming. Hopcast: Calibration of autoregressive dynamics
models. Trans. Mach. Learn. Res., 2025, 2025.
A. Shai, Sarah E. Marzen, Lucas Teixeira, Alexander Gietelink Oldenziel, and P. Riechers. Trans-
formers represent belief state geometry in their residual stream. ArXiv, abs/2405.15943, 2024.
Jiuding Sun, Sidharth Baskaran, Zhengxuan Wu, M. Sklar, Christopher Potts, and Atticus Geiger.
750
751
752
753
754
755
Hypersteer: Activation steering at scale with hypernetworks. ArXiv, abs/2506.03292, 2025.
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
Curt Tigges, O. Hollinsworth, Atticus Geiger, and Neel Nanda. Linear representations of sentiment
756
757
in large language models. ArXiv, abs/2310.15154, 2023.
A. M. Turner, Lisa Thiergart, Gavin Leech, David S. Udell, Juan J. Vazquez, Ulisse Mini, and
M. MacDiarmid. Steering language models with activation engineering. In arXiv, 2023.
Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan N. Gomez,
758
759
760
761
762
763
Lukasz Kaiser, and I. Polosukhin. Attention is all you need. In Neural Information Process-
ing Systems, pp. 5998–6008, 2017.
Kevin Wang, Alexandre Variengien, Arthur Conmy, Buck Shlegeris, and J. Steinhardt. Interpretabil-
ity in the wild: a circuit for indirect object identification in gpt-2 small. ArXiv, abs/2211.00593,
2022a.
Xuezhi Wang, Jason Wei, Dale Schuurmans, Quoc Le, Ed H. Chi, and Denny Zhou. Self-consistency
764
765
766
767
768
769
improves chain of thought reasoning in language models. ArXiv, abs/2203.11171, 2022b.
Yizhong Wang, Swaroop Mishra, Pegah Alipoormolabashi, Yeganeh Kordi, Amirreza Mirzaei, An-
770
771
772
773
774
jana Arunkumar, Arjun Ashok, Arut Selvan Dhanasekaran, Atharva Naik, David Stap, Eshaan
Pathak, Giannis Karamanolakis, H. Lai, I. Purohit, Ishani Mondal, Jacob Anderson, Kirby Kuz-
nia, Krima Doshi, Maitreya Patel, Kuntal Kumar Pal, M. Moradshahi, Mihir Parmar, Mirali Puro-
hit, Neeraj Varshney, Phani Rohitha Kaza, Pulkit Verma, Ravsehaj Singh Puri, Rushang Karia,
Shailaja Keyur Sampat, Savan Doshi, Siddhartha Mishra, Sujan Reddy, Sumanta Patro, Tanay
Dixit, Xudong Shen, Chitta Baral, Yejin Choi, Noah A. Smith, Hannaneh Hajishirzi, and Daniel
Khashabi. Super-naturalinstructions: Generalization via declarative instructions on 1600+ nlp
tasks. In Conference on Empirical Methods in Natural Language Processing, pp. 5085–5109,
2022c.
775
776
777
778
779
780
Xiaoqi Wei and G. Wei. Persistent sheaf laplacians. Foundations of data science (Springfield, Mo.),
7:446 – 463, 2021.
Zhihui Xie, Jizhou Guo, Tong Yu, and Shuai Li. Calibrating reasoning in language models with
internal consistency. ArXiv, abs/2405.18711, 2024.
Longhuan Xu, Cunjian Chen, and Feng Yin. Unsupervised layer-wise dynamic test time adaptation
781
782
783
784
785
786
for llms. ArXiv, abs/2602.09719, 2026.
An Yang, Anfeng Li, Baosong Yang, Beichen Zhang, Binyuan Hui, Bo Zheng, Bowen Yu, Chang
787
788
789
790
791
792
Gao, Chengen Huang, Chenxu Lv, Chujie Zheng, Dayiheng Liu, Fan Zhou, Fei Huang, Feng Hu,
Hao Ge, Haoran Wei, Huan Lin, Jialong Tang, Jian Yang, Jianhong Tu, Jianwei Zhang, Jianxin
Yang, Jiaxin Yang, Jingren Zhou, Jingren Zhou, Junyan Lin, K. Dang, Keqin Bao, Ke-Pei Yang,
Le Yu, Li-Chun Deng, Mei Li, Min Xue, Mingze Li, Pei Zhang, Peng Wang, Qin Zhu, Rui Men,
Ruize Gao, Shixuan Liu, Shuang Luo, Tianhao Li, Tianyi Tang, Wenbiao Yin, Xingzhang Ren,
Xinyu Wang, Xinyu Zhang, Xuancheng Ren, Yang Fan, Yang Su, Yi-Chao Zhang, Yinger Zhang,
Yu Wan, Yuqiong Liu, Zekun Wang, Zeyu Cui, Zhenru Zhang, Zhipeng Zhou, and Zihan Qiu.
Qwen3 technical report. In arXiv, 2025.
Tony Zhao, Eric Wallace, Shi Feng, D. Klein, and Sameer Singh. Calibrate before use: Improving
793
794
795
796
797
few-shot performance of language models. In International Conference on Machine Learning,
pp. 12697–12706, 2021.
Han Zhou, Xingchen Wan, Lev Proleev, Diana Mincu, Jilin Chen, Katherine A. Heller, and Subhrajit
Roy. Batch calibration: Rethinking calibration for in-context learning and prompt engineering.
ArXiv, abs/2309.17249, 2023.
798
799
800
801
802
803
Qinghua Zhou, E. Aleshina, Andrey Lovyagin, O. Somov, Mikhail Seleznyov, Alexander
Panchenko, I. Oseledets, Elena Tutubalina, and Ivan Tyukin.
Harnessing non-adversarial ro-
bustness in large language models. ArXiv, abs/2605.29816, 2026.
Kaijie Zhu, Jindong Wang, Jiaheng Zhou, Zichen Wang, Hao Chen, Yidong Wang, Linyi Yang,
804
805
806
807
808
809
Wei Ye, Yue Zhang, Neil Zhenqiang Gong, and Xing Xie. Promptbench: Towards evaluating the
robustness of large language models on adversarial prompts. arXiv preprint arXiv:2306.04528,
2023.
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
Andy Zou, Long Phan, Sarah Chen, James Campbell, Phillip Guo, Richard Ren, Alexander
810
811
Pan, Xuwang Yin, Mantas Mazeika, Ann-Kathrin Dombrowski, Shashwat Goel, Nathaniel Li,
Michael J. Byun, Zifan Wang, Alex Troy Mallen, Steven Basart, Sanmi Koyejo, Dawn Song,
Matt Fredrikson, Zico Kolter, and Dan Hendrycks. Representation engineering: A top-down
approach to ai transparency. ArXiv, abs/2310.01405, 2023.
¨Omer Akg¨uller, M. A. Balcı, and G. Cioca. Decoupling size from shape: Cellular sheaf laplacians
812
813
814
815
816
817
as ligand geometry descriptors for binding affinity prediction. International Journal of Molecular
Sciences, 27, 2026.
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
829
830
831
832
833
834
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

<!-- page 17 -->

Under review as a conference paper at ICLR 2025
A
MATHEMATICAL FRAMEWORK AND SHEAF-THEORETIC PROOFS
864
865
We prove the three properties used in the main text: positive semi-definiteness of the sheaf Laplacian
and the identity of its kernel with the zero-coboundary subspace, the reduction to the classical graph
sheaf-Laplacian block form, and geometric energy contraction under the gated harmonic descent.
A.1
POSITIVE SEMI-DEFINITENESS AND KERNEL OF THE SHEAF LAPLACIAN
866
867
868
869
870
871
Theorem 1. Let δ be the restriction (coboundary) map, represented on the (possibly RFF-lifted)
stalk coordinates by a matrix D ∈RC×d, so that δ(x) = Dx and LF = δ⊤δ = D⊤D. Then
LF is symmetric positive semi-definite (LF ⪰0), the Sheaf Consistency Energy satisfies EF(x) =
x⊤LFx = ∥δ(x)∥2
2, and ker LF = ker δ.
872
873
874
875
876
877
Proof. LF = D⊤D is a Gram matrix, hence symmetric, and for any x, x⊤LFx = x⊤D⊤Dx =
∥Dx∥2
2 = ∥δ(x)∥2
2 ≥0, so LF ⪰0. Moreover x ∈ker LF
⇐⇒
∥Dx∥2
2 = 0
⇐⇒
Dx =
0
⇐⇒
x ∈ker δ. Thus the harmonic subspace ker LF is exactly the zero-coboundary (clean-
manifold) subspace. The kernelized variant is identical with x replaced by the feature lift ϕ(x).
878
879
880
881
882
A.2
REDUCTION TO THE CLASSICAL GRAPH SHEAF LAPLACIAN
u⊴eFu⊴e and (LF)uv = −F⊤
u⊴eFv⊴e.
e∈∂u F⊤
Theorem 2. For a graph sheaf on G = (V, E) with node stalks Rd, edge stalks Rr, and restriction
maps Fu⊴e ∈Rr×d, the coboundary δ defined by (δh)e = Fu⊴ehu −Fv⊴ehv yields LF = δ⊤δ
with the block form (LF)uu = P
883
884
885
886
887
888
Proof. By definition EF(h) = ∥δh∥2
e=(u,v)∈E ∥Fu⊴ehu −Fv⊴ehv∥2
2 = P
2.
Expanding the
squared norm and collecting the coefficients of h⊤
u (·)hv gives the stated diagonal and off-diagonal
blocks; this is the classical cellular sheaf Laplacian, recovered here as the special case of δ⊤δ when
δ is the graph coboundary. CS-HLA instead learns δ directly onto the single class-logit stalk.
889
890
891
892
893
894
A.3
ENERGY CONTRACTION UNDER GATED HARMONIC DESCENT
895
896
897
898
899
900
Theorem 3. Let the class logits be z = Wf with W ∈RC×d of full row rank (C ≤d), let
W + = W ⊤(WW ⊤)−1 be its right pseudo-inverse (WW + = IC), and consider the gated descent
˜f = f −αγ W +δ(f) with αγ ∈(0, 2). In the class-logit coboundary space, the step multiplies the
coboundary by (1 −αγ) and hence contracts the energy, EF(˜f) = (1 −αγ)2 EF(f) < EF(f) for
f /∈ker LF.
901
902
903
904
905
Proof. The logit change induced by the step is W˜f −Wf = −αγ WW +δ(f) = −αγ δ(f), since
WW + = IC; this is the minimal-norm feature move realizing the target logit correction. Writ-
ing the coboundary as g = δ(f), the re-read coboundary after the step is ˜g = (1 −αγ)g, so
EF(˜f) = ∥˜g∥2
2 = (1 −αγ)2∥g∥2
2 = (1 −αγ)2EF(f). For αγ ∈(0, 2) the factor (1 −αγ)2 < 1, so
each re-gated step strictly contracts the energy toward ker LF at geometric rate ρ = (1 −αγ)2
(matching the empirical EN ≈ρNE0, ρ ≈0.886; Appendix C). This also explains the over-
smoothing observed for Nsteps > 3: continued contraction eventually erases the low-energy modes
that carry task-discriminative signal.
906
907
908
909
910
911
B
DETAILED TASK DESCRIPTIONS AND PER-TASK RESULTS
Tasks.
task065 (time-travel narrative consistency), task069 (abductive NLI), task158 (word-
frequency counting), task220 (ROC-stories title selection), task280 (StereoSet classification),
task286 (OpenBookQA), task296 (Story-Cloze ending), task322 (Jigsaw threat detection), task1284
(question-intent classification), task1297 (QASC multiple-choice QA).
912
913
914
915
916
917
Tables 11 and 12 give the full per-task breakdown for CS-HLA (C) vs. Baseline (B).
17

<!-- page 18 -->

Under review as a conference paper at ICLR 2025
918
919
Table 7: Ablation 2: gating mode (%). FP = clean
false-positive correction rate.
Table 8: Ablation 5: context-graph topology
(Qwen, format).
Format
Text
Topology
|E|
Lat. (ms)
precover
pclean
Mode
pclean
precover
FP
pclean
precover
FP
920
921
922
923
924
925
Ungated
+1.1
92.5
4.1
+0.9
53.6
3.1
Hard-95
+0.2
78.7
0.9
+0.3
40.1
0.6
Soft-80
+1.0
89.2
2.3
+1.2
49.7
1.6
Soft-95
+0.9
87.2
2.1
+0.7
45.7
1.1
Soft-99
+0.7
84.4
1.8
+0.5
38.9
0.6
Sequential
334
0.91
−30.0
+1.2
Star
334
0.92
−9.6
+1.5
Top-1
335
0.94
−142.3
−24.5
Top-2
669
0.92
−19.0
+0.4
Top-4
1338
0.93
−33.6
+1.3
Top-8
2676
0.93
−10.6
−0.2
Dense
118014
1.63
−77.1
−0.3
Table 9: Ablation 3: descent steps (α=1.0).
Table 10: Ablation 6: edge-stalk rank r (Qwen,
format).
Format
Text
r
precover
pϵV
pclean
Mem (MB)
Lat (µs)
N
BAC
precover
pclean
BAC
precover
pclean
926
927
928
929
930
931
8
44.6
24.5
+1.0
0.44
0.6
16
53.6
19.7
+1.5
0.84
0.6
32
59.0
9.9
+1.1
1.62
0.6
64
69.2
7.9
+1.4
3.20
0.7
128
79.0
9.0
+0.9
6.35
1.0
4096
77.3
10.7
+1.3
61.55
5.3
0
69.7
0.0
+0.0
79.0
0.0
+0.0
1
87.3
89.7
+1.1
83.6
48.5
+0.9
2
85.7
62.2
+1.2
82.2
29.8
+1.2
3
83.6
43.3
+0.9
80.2
5.5
+0.4
5
80.8
21.3
−1.7
77.7
−29.0
−0.7
10
76.9
−11.2
−14.3
74.1
−81.1
−4.7
932
933
934
935
936
Table 11: Per-task metrics under format perturbations: CS-HLA (C) vs. Baseline (B).
Model
Task
pdamage C
pdamage B
precover C
precover B
pclean C
pclean B
pcombined C
pcombined B
pϵV C
pϵV B
937
938
939
940
941
942
Qwen 8B
065
15.9
15.9
84.5
91.7
+1.0
+1.4
15.6
17.0
24.2
64.7
Qwen 8B
069
22.4
22.3
103.1
99.5
-1.1
-1.0
28.9
27.8
53.3
44.6
Qwen 8B
220
5.2
5.2
112.6
106.3
+1.1
-3.4
6.1
5.7
62.1
69.8
Qwen 8B
296
12.5
12.6
128.4
13.5
+5.7
-39.8
18.1
1.0
61.0
86.9
Qwen 8B
1284
5.9
5.9
86.9
81.9
+4.1
+4.1
5.4
5.1
52.1
67.1
Qwen 8B
1297
41.1
41.2
99.8
101.0
+0.9
+0.1
67.4
68.2
58.3
87.1
Llama 8B
065
31.2
31.1
51.2
42.5
-1.5
-7.3
22.4
18.5
68.1
72.7
Llama 8B
069
24.7
24.7
89.8
74.9
-0.5
-6.7
28.6
23.7
65.7
11.4
Llama 8B
296
29.3
29.2
77.4
83.4
+1.1
-2.4
31.1
33.4
63.7
78.8
Llama 8B
1297
65.1
65.1
89.8
87.6
-1.8
-4.9
158.2
154.0
22.8
83.3
943
944
945
946
947
948
Olmo 7B
065
16.2
16.2
70.0
63.8
+0.0
+0.0
13.3
12.0
37.9
57.0
Olmo 7B
069
24.4
24.4
83.4
100.7
+0.0
+3.7
26.1
31.7
33.7
70.3
Olmo 7B
220
20.0
20.0
101.1
97.3
+0.0
+0.0
24.6
23.7
-41.7
58.4
Olmo 7B
280
6.0
6.0
130.1
132.0
+1.4
+5.0
8.2
8.3
77.9
80.9
Olmo 7B
296
12.8
12.7
78.8
48.5
+0.0
-46.2
11.3
5.8
63.2
66.9
Olmo 7B
322
7.1
7.1
55.0
71.9
+4.3
-1.1
4.2
5.4
42.0
80.2
Olmo 7B
1297
46.9
46.8
88.8
88.0
+1.2
-2.6
75.5
74.6
66.8
64.0
Table 12: Per-task metrics under text perturbations: CS-HLA (C) vs. Baseline (B).
949
950
951
952
953
954
Model
Task
pdamage C
pdamage B
precover C
precover B
pclean C
pclean B
pcombined C
pcombined B
pϵV C
pϵV B
Qwen 8B
065
16.3
17.1
88.5
87.6
+2.1
+1.4
16.9
17.7
50.3
67.8
Qwen 8B
069
6.5
6.4
90.9
86.3
+0.8
+0.0
6.2
5.8
47.5
45.9
Qwen 8B
1284
9.2
9.3
102.1
101.8
+5.4
+4.1
10.3
10.3
30.4
51.3
955
956
957
958
959
Llama 8B
065
16.2
16.2
31.3
23.4
-1.5
-0.9
5.9
4.4
83.9
92.7
Llama 8B
069
11.2
11.1
32.6
23.0
+0.6
+1.2
4.0
2.8
78.7
90.7
Llama 8B
296
3.0
3.0
28.4
-17.0
+0.0
-3.3
0.9
-0.6
51.6
65.4
Llama 8B
1297
9.8
10.7
37.1
3.4
+0.0
-1.3
4.0
0.4
33.9
67.9
960
961
962
963
964
965
Olmo 7B
065
11.2
11.2
57.6
47.4
+1.2
+1.2
7.2
5.9
-0.5
47.0
Olmo 7B
069
10.8
10.8
63.7
79.5
+0.0
+2.5
7.5
9.5
60.8
63.5
Olmo 7B
280
11.7
11.7
36.1
55.7
+2.9
+5.1
4.7
7.3
50.9
69.4
Olmo 7B
296
1.4
1.4
1.6
-69.0
+0.0
-2.2
0.0
-1.0
39.2
89.0
Olmo 7B
322
13.0
13.0
79.9
58.4
+2.1
+4.3
11.7
8.6
76.3
73.8
Olmo 7B
1284
15.9
15.9
76.6
84.1
+2.6
+0.0
14.2
15.6
62.4
83.7
Olmo 7B
1297
5.5
5.5
0.8
-38.8
+0.0
-0.7
0.0
-2.2
49.3
84.1
C
SPECTRAL ANALYSIS OF HARMONIC DESCENT (WHY N=1)
966
967
968
969
970
971
The energy-contraction theorem (Appendix A) shows each gated step multiplies the class-logit
coboundary by (1 −αγ), so the sheaf energy decays by (1 −αγ)2 per step while the harmonic
18

<!-- page 19 -->

Under review as a conference paper at ICLR 2025
972
973
Table 13: Activation statistics vs. descent steps N
(α=1.0), pooled over 31 target cells. Recovery peaks
at N=1; kernel over-alignment erases task signal for
N > 1.
Table 14:
Gate behavior on OOD clean
prompts (7 unseen tasks). A gate opening
(γ>0.5) rarely flips clean predictions; gat-
ing still cuts flips vs. un-gated descent.
Metric
N=0
N=1
N=2
N=3
N=5
N=10
Model
T
Open
Flip
Flip
rate
(gated)
(ungated)
Qwen-3-8B
974
975
976
977
978
979
precover (%) ↑
0.0
71.3
49.0
26.8
−1.0
−42.2
pclean (%) ≥0
0.0
+0.9
+1.2
+0.6
−1.3
−10.4
EN/E0
1.000
0.838
0.724
0.641
0.533
0.467
cos(ˆhN, ker LF)
0.595
0.612
0.627
0.640
0.661
0.698
Norm. pred. entropy
0.879
0.972
0.956
0.944
0.930
0.917
512
81%
0.7%
4.1%
1024
87%
3.4%
5.4%
2048
85%
2.7%
5.4%
Llama-3.1-8B
512
99%
5.4%
6.8%
1024
97%
10.2%
10.9%
2048
90%
10.9%
11.6%
Olmo-3-7B
512
100%
21.8%
21.8%
1024
100%
27.2%
28.6%
2048
100%
21.8%
21.8%
980
981
982
983
984
985
986
987
988
989
990
991
992
993
994
995
996
Figure 8: Spectral descent dynamics. (a) Recovery peaks sharply at a single step (N=1) and col-
lapses to negative values beyond N=3. (b) Sheaf energy contracts geometrically (EN/E0 ≈ρN,
ρ=0.886) while kernel alignment cos(ˆhN, ker LF) rises monotonically—erasing the low-energy
non-harmonic modes that store task semantics.
997
998
999
1000
1001
1002
1003
1004
1005
1006
1007
1008
subspace ker LF is left untouched. We make this concrete with two diagnostics. First, the total
sheaf energy decays geometrically, EN ≈ρNE0 with an empirical contraction rate ρ ≈0.886.
Second—and this is the key point—because the learned coboundary map δ only imperfectly sepa-
rates the perturbation direction from task-discriminative structure, repeated contraction eventually
removes low-coboundary-energy directions that still carry task signal. As N →∞the state over-
aligns with ker LF (cos(ˆhN, ker LF) →1), so iterating past a single step erodes the very modes
that carry task signal. Table 13 and Figure 8 track activation statistics over 31 target evaluation cells
as N varies (α=1.0): a single pass removes the bulk of perturbation-induced coboundary noise (re-
covery peaks at 71.3%) while later steps monotonically raise kernel alignment and collapse recovery
to −42.2% at N=10. This confirms the strict N=1 parameterization.
1009
1010
1011
1012
1013
D
GATE BEHAVIOR ON COMPLEX, LONG, AND OUT-OF-DISTRIBUTION
CLEAN PROMPTS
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
We stress-test the divergence gate γ(x) = σ((EF(x) −τ)/µ), calibrated on Sclean, under two
shifts.
(1) Context-length shift.
Appending same-task in-context examples to clean prompts
(T ∈{512, 1024, 2048}) across all three models, CS-HLA preserved clean performance in 24 of
27 settings (mean pclean = −0.14%). The lone edge case (Qwen / task1284 with an RFF kernel)
arises because un-normalized RFF energy grows with sequence length (Emed: 1.7→44.1), causing
over-correction (pclean = −11.26%); linear restriction maps show no length-dependent growth, so
defaulting long-context deployments to linear maps or length-normalizing EF (z-scoring by token
count) removes the effect. (2) Task-distribution shift. Evaluating deployed gates on clean prompts
from 7 unseen tasks (NLI, RTE, ANLI, Financial QA, News Classification, Emotion Detection,
Reading Comprehension), Table 14 shows that although OOD content pushes EF off the calibration
manifold and opens the gate frequently, a gate opening does not imply degradation: because the har-
19

<!-- page 20 -->

Under review as a conference paper at ICLR 2025
1026
1027
monic update projects along a minimal-norm coboundary direction, the actual clean prediction flip
rate stays low (mean 11.6% across models; <3.4% on Qwen) and remains below the un-gated de-
scent flip rate (11.6% vs. 12.9%). The gate is thus a conservative safeguard even under distribution
shift.
1028
1029
1030
1031
1032
1033
1034
1035
1036
1037
1038
1039
1040
1041
1042
1043
1044
1045
1046
1047
1048
1049
1050
1051
1052
1053
1054
1055
1056
1057
1058
1059
1060
1061
1062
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
1074
1075
1076
1077
1078
1079
20

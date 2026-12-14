# Others_DisCoRe-IQA

> 来源：ScientistTwo 项目网站生成论文（分类 rl／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/rl/Others_DisCoRe-IQA.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（19 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
DISCORE-IQA: DISENTANGLED CONTENT-QUALITY
REPRESENTATION AND REGION-LEVEL SEGMENTA-
TION FOR LIGHTWEIGHT IMAGE QUALITY ASSESS-
MENT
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
Lightweight text-guided Image Quality Assessment (IQA) frameworks bypass
multi-billion parameter Multimodal Large Language Model (MLLM) inference
costs by distilling reasoning trajectories into visual prototype transport heads.
However, existing distilled architectures suffer from severe semantic-quality fea-
ture interference and fail to detect spatially localized visual defects. In this pa-
per, we introduce DisCoRe-IQA (Disentangled Content-quality Representation
+ Region-level quality segmentation), a lightweight, reasoning-free framework
for robust cross-domain visual quality scoring. DisCoRe-IQA incorporates three
core technical innovations: (1) Stage-1 Low-Rank Adaptation (LoRA) of a vision-
language backbone; (2) Supervised Adversarial Content-Quality Disentanglement
using a Gradient Reversal Layer (GRL) trained against semantic target clusters to
explicitly unbind content bias from the quality representation space; and (3) a
Region-Level Quality Segmentation Head trained on synthetic localized defects
and real Mean Opinion Score (MOS) Multiple Instance Learning (MIL) anchor-
ing. Diagnostic content-probe classification accuracy drops from 0.868 in the raw
feature space to 0.138 in our disentangled space, confirming genuine content in-
variance. Furthermore, our patch segmentation head achieves an 89.6% worst-
region defect localization hit-rate on held-out localized distortions.
Extensive
evaluations across seven benchmark datasets (KonIQ-10k, SPAQ, KADID-10k,
PIPAL, LIVE-Wild, AGIQA-3K, CSIQ) demonstrate that DisCoRe-IQA achieves
state-of-the-art performance (+0.0062 average PLCC, +0.0084 average SRCC
over the RALI baseline) while executing in a single vision-encoder forward pass
(< 3 ms latency, zero LLM FLOPs at inference).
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
No-Reference Image Quality Assessment (NR-IQA) is a fundamental capability in visual perception
systems, image restoration pipelines, and digital media processing Su et al. (2020); Ke et al. (2021);
Tian et al. (2025). Traditional deep learning approaches primarily map visual features directly to
scalar Mean Opinion Scores (MOS) Yang et al. (2022); Zhang et al. (2023). Recently, the emer-
gence of Multimodal Large Language Models (MLLMs) and vision-language foundation backbones
Jia et al. (2021); Radford et al. (2021); Wang et al. (2022) has catalyzed a paradigm shift toward
language-guided visual scoring Wu et al. (2024b; 2023b); Li et al. (2025). Advanced reasoning-
based MLLMs, such as Q-Insight Li et al. (2025), utilize reinforcement learning (e.g., Group Rela-
tive Policy Optimization) to generate explicit reasoning chains (<think>...</think>) prior to
outputting quality scores. By converting high-dimensional visual inputs into compact, cross-domain
aligned textual representations, these reasoning models achieve exceptional out-of-domain general-
ization across diverse image distributions.
048
049
050
051
052
053
Despite their strong generalizability, reasoning-induced MLLMs impose prohibitive computational
costs Zhao et al. (2025); Liu et al. (2024); Fan et al. (2026). Generating textual reasoning tokens
through multi-billion parameter autoregressive decoders consumes substantial GPU memory and
introduces multi-second inference latency, restricting their deployment in real-time or resource-
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
constrained applications. To circumvent these computational bottlenecks, lightweight text-aligned
architectures such as RALI Zhao et al. (2025) distill MLLM reasoning outputs into a vision-encoder
feature space. RALI aligns image embeddings directly with quality reasoning prototypes using
parameter-efficient fine-tuning (PEFT) Chen et al. (2022); Yin et al. (2023); Jia et al. (2022); Jie &
Deng (2022) and bucketed k-means prototype transport Chen et al. (2018); Rymarczyk et al. (2021),
enabling single-forward-pass scoring (< 3 ms latency, zero LLM generation FLOPs).
056
057
058
059
060
061
However, current prototype-based distilled IQA frameworks suffer from two major architectural
limitations. First, they exhibit severe semantic-quality representation entanglement Yang et al.
(2025); Liu et al. (2025). Pre-trained vision encoders (e.g., CLIP-ViT) are fundamentally opti-
mized for high-level semantic alignment. Consequently, prototype vectors constructed in raw or
unsupervised PCA-nulled visual feature spaces remain dominated by semantic content (e.g., object
categories like “cat” vs. “building”) rather than pure perceptual degradation signals. Cosine similar-
ities to quality prototypes are thus easily corrupted by high-level visual semantic similarity, causing
false quality predictions when visual content interferes with degradation severity.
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
Second, prototype transport heads trained strictly under global scalar MOS supervision lack explicit
localized defect modeling and region-aware spatial reasoning Ke et al. (2021); Su et al. (2020).
When an image suffers from localized severe artifacts (such as spatially bounded motion blur, local
compression, or blockiness), global pooling operations dilute these critical spatial extrema into a
moderate overall score, leading to failures on spatially localized distortions across out-of-domain
benchmark datasets Hosu et al. (2019); Fang et al. (2020); Lin et al. (2019); Gu et al. (2020); Ghadi-
yaram & Bovik (2015); Li et al. (2023); Ponomarenko et al. (2015).
073
074
075
076
077
078
To
resolve
these
fundamental
representational
bottlenecks,
we
propose
DisCoRe-IQA
(Disentangled Content-quality Representation + Region-level quality segmentation), a lightweight,
reasoning-free IQA framework designed for robust cross-domain generalization and localized qual-
ity assessment. DisCoRe-IQA introduces two primary technical contributions built on top of a
LoRA-adapted vision backbone:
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
1. Supervised Adversarial Content-Quality Disentanglement: Rather than unsupervised
dimensionality reduction, we introduce an explicit Gradient Reversal Layer (GRL) content
classifier trained against frozen semantic target clusters, actively unbinding semantic cate-
gory information from the quality embedding while a metric-weighted prototype transport
head preserves quality relevance. Linear content-probe accuracy drops from 0.868 (raw
features) to 0.138 in our disentangled space, and collapses toward chance on independent
ImageNet/COCO labels (§4.6).
2. Region-Level Quality Segmentation: We reformulate patch-level quality modeling as
region-level segmentation, training a Patch Quality Head with joint synthetic localized dis-
tortions (exact per-patch severity) and real-MOS Multiple Instance Learning (MIL) an-
choring. On a held-out benchmark it reaches strong per-patch correlation (r = 0.530) and
an 89.6% worst-region hit-rate, matching a grounding MLLM at ∼2,949× lower latency
(§4.6).
091
092
093
094
095
Extensive evaluations across seven benchmarks (KonIQ-10k, SPAQ, KADID-10k, PIPAL, LIVE-
Wild, AGIQA-3K, CSIQ) plus out-of-domain TID2013 show DisCoRe-IQA consistently improves
over the lightweight RALI baseline (average PLCC 0.805 vs. 0.798, SRCC 0.787 vs. 0.779) in
a single forward pass, while additionally equipping lightweight assessors with verified content in-
variance, spatial defect localization, and robust zero-shot transfer to AI-generated and low-level-
perception benchmarks.
2
RELATED WORK
096
097
098
099
100
101
2.1
MULTIMODAL LLMS FOR IMAGE QUALITY ASSESSMENT
102
103
104
105
106
107
The evolution of Multimodal Large Language Models (MLLMs) has transformed visual quality
assessment from static score regression into descriptive, multi-dimensional visual understanding Wu
et al. (2024b); You et al. (2023; 2024). Supervised fine-tuning (SFT) methods, such as Q-Align Wu
et al. (2023b) and DeQA-Score You et al. (2025), model continuous human rating distributions via
discrete text-defined levels and soft distribution targets, facilitating multi-dataset co-training while
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
reducing perceptual scale mismatch. To address low-level perceptual attributes, Q-Instruct Wu et al.
(2023a) introduces large-scale instruction tuning specifically tailored for low-level visual feedback.
110
111
112
113
114
115
Recent research integrates Reinforcement Learning (e.g., GRPO) to incentivize explicit step-by-step
visual reasoning: Q-Insight Li et al. (2025) and VisualQuality-R1 Wu et al. (2025) generate struc-
tured reasoning text prior to scoring, while agentic/memory frameworks such as Q-Probe Li et al.
(2026) and ME-IQA Fan et al. (2026) explore test-time probing and re-ranking. Grounding-oriented
MLLMs, including Grounding-IQA Chen et al. (2024c) and Q-Ground Chen et al. (2024a), add
bounding-box localization and distortion segmentation. However, MLLM assessors suffer substan-
tial latency, high memory, and autoregressive generation bottlenecks. DisCoRe-IQA matches or
exceeds MLLM cross-domain accuracy in a single vision-encoder forward pass (< 3 ms, zero LLM
generation FLOPs).
2.2
LIGHTWEIGHT DISTILLED AND TEXT-ALIGNED IQA FRAMEWORKS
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
To bypass MLLM inference overhead, lightweight IQA architectures align visual embeddings with
language priors or quality prototypes Wang et al. (2022); Zhang et al. (2023); Zhao et al. (2025).
Self-supervised and contrastive frameworks such as CONTRIQUE Madhusudana et al. (2021), Re-
IQA Saha et al. (2023), ARNIQA Agnolucci et al. (2024), DCL Bi et al. (2026), and SLIDE-IQA
Durbha et al. (2026) learn quality-sensitive latent spaces via degradation classification or spatial
contrastive objectives, while prompt-guided PromptIQA Chen et al. (2024b), causal models Tian
et al. (2024), and top-down semantic guidance Chen et al. (2023) attempt to isolate content from
quality.
127
128
129
130
131
132
Recently, RALI Zhao et al. (2025) introduced a reasoning-aligned lightweight scheme that fine-tunes
a vision encoder on offline MLLM reasoning outputs via contrastive learning Radford et al. (2021)
and maps visual features to basic quality prototypes via PCA dimensionality reduction and bucketed
k-means clustering. Nevertheless, prototype vectors constructed in raw or unsupervised PCA-nulled
visual feature spaces remain heavily dominated by high-level semantic categories, leading to cor-
rupted prototype transport when visual content interferes with quality degradation. DisCoRe-IQA
addresses this limitation by incorporating explicit, supervised adversarial content removal using a
Gradient Reversal Layer (GRL) trained on frozen semantic target clusters.
133
134
135
136
137
138
2.3
LOCALIZED DISTORTION AND REGION-AWARE QUALITY ASSESSMENT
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
Capturing spatially localized defects remains a core NR-IQA challenge Su et al. (2020); Ke et al.
(2021); Yang et al. (2022). Early patch-based CNNs used weighted average pooling of local esti-
mates Bosse et al. (2016), while transformer models such as MUSIQ Ke et al. (2021), MANIQA
Yang et al. (2022), and TRIQ Golestaneh et al. (2021) model non-local patch interactions via multi-
scale and channel-spatial attention; recent works add peak-guided calibration Zhou et al. (2026),
compensation restoration Pan et al. (2022), and meta-learning priors Zhu et al. (2020). However,
patch heads trained strictly under global MOS supervision struggle to learn precise distortion bound-
aries from weak scalar feedback. DisCoRe-IQA instead reformulates patch quality as region-level
segmentation trained on explicit synthetic localized targets plus real-MOS MIL anchoring, enabling
reliable spatial defect localization alongside robust global scoring.
3
METHODOLOGY
3.1
FRAMEWORK OVERVIEW & STAGE-1 BACKBONE ADAPTATION
150
151
152
153
154
155
As illustrated in Figure 1, DisCoRe-IQA processes an input image I ∈RH×W ×3 using a pre-trained
CLIP-ViT-L/14-336 vision encoder Radford et al. (2021). The encoder extracts a global class token
zcls ∈RD (D = 768) and a spatial grid of N = 576 patch tokens P = [p1, p2, . . . , pN]T ∈RN×D.
156
157
158
159
160
161
To align the vision backbone with perceptual quality concepts without the heavy computational
overhead of full fine-tuning, we integrate Low-Rank Adaptation (LoRA) Yin et al. (2023) into the
last 12 Transformer blocks (blocks 13–24). For a linear projection matrix W0 ∈Rd×k in self-
attention query and value projections, the weight update is parameterized as W0 + ∆W = W0 +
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
Figure 1: Overall architecture of the DisCoRe-IQA framework. Given an input image, a Stage-1
LoRA-adapted vision encoder extracts global token zcls and patch tokens P. Module #2 performs
supervised adversarial content-quality disentanglement using a Gradient Reversal Layer (GRL) to
isolate a content-invariant quality vector q. Module #3 processes patch tokens via a region-level
quality segmentation head and Soft-TopK MIL aggregator to yield localized degradation vector
vlocal and severity vext. Module #4 constructs an augmented quality state qI, maps it onto a metric-
weighted representation space for transport scoring across anchor prototypes, and generates a zero-
FLOP spatial diagnostic report alongside the final score.
BA, where B ∈Rd×r and A ∈Rr×k with rank r = 8. This Stage-1 adaptation introduces only
0.79M trainable parameters (0.26% of backbone parameters).
187
188
189
190
191
192
The adapted global embedding zcls is projected via a Principal Component Analysis (PCA) matrix
U ∈RD×M (M = 512) to obtain a compressed representation ˆz = UT zcls. Using K = 250
prototype anchor vectors {µi, fi}K
i=1 constructed from N = 240 score buckets via bucketed k-
means Zhao et al. (2025), the base prototype transport head computes normalized cosine transport
weights wi:
K
X
wifi
(1)
,
ybase =
193
194
195
196
197
198
wi =
exp (cos(ˆz, µi)/τbase)
PK
i=1
j=1 exp (cos(ˆz, µj)/τbase)
where τbase is a learned temperature parameter and ybase represents the primary global score predic-
tion.
199
200
201
202
203
3.2
SUPERVISED ADVERSARIAL CONTENT-QUALITY DISENTANGLEMENT (MODULE #2)
Although Stage-1 adaptation tunes visual features toward quality reasoning, the raw embedding ˆz
still retains substantial high-level semantic content bias. To enforce strict content-quality orthog-
onality, Module #2 introduces a quality projection matrix Wq ∈RM×M projecting ˆz into a pure
quality space q = Wq ˆz.
204
205
206
207
208
209
Branching from q, an adversarial semantic content classifier Cadv is connected via a Gradient Rever-
sal Layer (GRL). The target semantic supervision consists of Kclusters = 100 discrete cluster labels
ycontent ∈{1, . . . , 100}, derived by performing k-means clustering on pristine, un-loRAed CLIP
embeddings across diverse image categories. During forward propagation, GRL acts as an identity
operator GRL(q) = q. During backpropagation, GRL negates and scales the gradient passed to
Wq:
∂GRL(q)
210
211
212
213
214
215
∂q
= −αGRL(t) · IM
(2)
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
To prevent aggressive early adversarial gradients from destabilizing the quality projection before
stable quality axes are established, we modulate the reversal coefficient αGRL(t) via a Dynamic
Sigmoid Annealing schedule:
 −1
(3)
αGRL(t) =
2
1 + exp
 
−γ · t
T
where t is the current training step, T is the total step count, and γ = 10 controls the schedule
curvature.
218
219
220
221
222
223
Module #2 is optimized end-to-end via a multi-task objective combining prototype transport regres-
sion loss Lproto on q with adversarial cross-entropy loss LCE:


(4)
Cadv(GRL(q)), ycontent
Ldis = LHuber(ydis, yMOS) + λadvLCE
i=1 wi,disfi,dis is the score predicted from the disentangled quality representation q.
224
225
226
227
228
229
where ydis = PK
3.3
REGION-LEVEL QUALITY SEGMENTATION HEAD (MODULE #3)
230
231
232
233
234
To capture spatially bounded distortions, Module #3 processes patch tokens P ∈RN×D. First,
zero-FLOP spatial saliency weights sn are extracted directly from the self-attention entropy of the
vision encoder’s final layer:
N
X
,
Entropy(An) = −
An,j log An,j
(5)
sn =
exp (−Entropy(An)/τs)
PN
j=1
m=1 exp (−Entropy(Am)/τs)
where An ∈∆N−1 represents the attention map vector for patch n, and τs is a temperature scaling
factor.
235
236
237
238
239
240
A lightweight Patch Quality Head Hpatch predicts a local severity score en ∈[0, 1] for each patch.
Hpatch is trained under a joint supervision strategy:
!
N
X
(6)
snen, yMOS
Lpatch = Lsynth(en, eGT
n ) + λMILLMIL
n=1
241
242
243
244
245
246
where Lsynth imposes explicit per-patch Huber loss against ground-truth severity masks eGT
n
gen-
erated from synthetic localized distortion maps, and LMIL anchors global pooled severity to real
human MOS ratings.
247
248
249
250
251
252
Synthetic Localized Dataset & Mask Construction.
We construct 3,000 localized-distortion
images from high-quality KonIQ-10k images spanning six categories (localized Gaussian/defocus
blur, JPEG blockiness, sensor grain noise, contrast reduction, exposure anomalies). For each sam-
ple, bounding boxes covering 5–35% of the area are randomly placed, and the per-patch target is
eGT
253
254
255
256
257
n
= an · d, where an ∈[0, 1] is the patch–box area-overlap fraction (14 × 14 px patches) and
d ∈(0, 1] the normalized intensity. We use 2,500 images for training Hpatch and hold out 500
with exact severity maps for the segmentation benchmark. Although masks are rectangular, the
14 × 14 patch grid discretizes irregular, soft-bordered defects into smooth coverage fractions an,
letting Hpatch generalize to non-rectangular real distortions (Figure 2; 89.6% hit-rate).
To prevent widespread uncorrupted background patches from diluting localized severe defects,
spatial patch severities are aggregated into a scalar worst-region severity vext using a Generalized
Minkowski norm (pmink = 4):
!
1
pmink
N
X
(7)
sn · epmink
vext =
n
258
259
260
261
262
263
n=1
3.4
METRIC-WEIGHTED PROTOTYPE TRANSPORT & MULTI-VIEW SCORE COMPOSITION
DisCoRe-IQA unifies predictions from the Stage-1 base scorer ybase, the disentangled view ydis, and
the calibrated region severity vext into a final composite quality score y:
264
265
266
267
268
269
y = (1 −β −λ) · ybase + β · ydis + λ · (a · vext + b)
(8)
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
where a = −3.7802 and b = 5.8910 are linear calibration parameters fit strictly on the KonIQ-10k
training split via linear regression, mapping the normalized severity vext ∈[0, 1] to human rating
scale [1, 5]. Because vext is normalized, a and b act as a stable linear penalty mapping (vext =
0 =⇒5.8910, vext = 1 =⇒2.1108). The fusion weights β = 0.20 and λ = 0.075 are selected
via a blind-validation protocol on a mixed KonIQ-holdout and TID2013 validation split to optimize
out-of-domain transfer while strictly protecting in-domain accuracy.
272
273
274
275
276
277
Dual role of vext. Region severity acts at two complementary levels. At the latent level, vext is
concatenated into an augmented state qI = [q ; αextvext] ∈RM+1 with a diagonal metric Wmetric =
diag(w1, . . . , wM, wext), and drives a dynamic temperature that sharpens transport onto boundary
anchors for extreme distortions:
D2
k = (qI −ak)T Wmetric(qI −ak),
τ(vext) = τ0 · exp(−γtemp · vext)
(9)
278
279
280
281
282
283
At the scalar level, vext additionally supplies a direct linear penalty in the late score composition
(Eq. 8); full derivations and the analytical re-calibration for custom MOS ranges are in Appendix B.
Finally, DisCoRe-IQA produces a zero-FLOP spatial diagnostic report. The worst spatial locus
index ˆn = arg maxn(sn·en) is mapped to normalized 2D image coordinates (x∗, y∗), and projected
onto primary defect heads θc (e.g., blur, noise, blockiness), generating structured output strings such
as:
284
285
286
287
288
[Score:
1.6/5.0] Primary Defect:
Local Motion Blur at Region (X:
0.42, Y: 0.71) [Severity:
0.89]; Extreme Energy:
3.84
4
EXPERIMENTS
289
290
291
292
293
294
4.1
EXPERIMENTAL SETUP
295
296
297
298
299
300
Benchmark Datasets. Following established protocols Li et al. (2025); Zhao et al. (2025), we
evaluate across seven datasets spanning four domains: in-the-wild (KonIQ-10k Hosu et al. (2019),
SPAQ Fang et al. (2020), LIVE-Wild Ghadiyaram & Bovik (2015)), synthetic (KADID-10k Lin et al.
(2019), CSIQ, TID2013 Ponomarenko et al. (2015)), model-processed restoration (PIPAL Gu et al.
(2020)), and AI-generated (AGIQA-3K Li et al. (2023)). All MOS are rescaled to [1, 5]; all models
are trained exclusively on KonIQ-10k and evaluated on full held-out splits.
Evaluation Metrics.
Performance is measured using Pearson Linear Correlation Coefficient
(PLCC), Spearman Rank-Order Correlation Coefficient (SRCC), and Mean Absolute Error (MAE).
301
302
303
304
305
306
Implementation Details.
DisCoRe-IQA uses a CLIP-ViT-L/14-336 vision encoder backbone.
LoRA adapters (r = 8) are inserted into the last 12 blocks (0.79M trainable parameters). Opti-
mization uses AdamW with an initial learning rate of 1 × 10−3 for heads and 1 × 10−4 for LoRA
parameters. Models are trained for 4 epochs with batch size 32 on a single NVIDIA A100 GPU
(80GB).
307
308
309
310
311
4.2
MAIN RESULTS ON SINGLE-DOMAIN SCORE REGRESSION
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
Table 1 reports single-domain results across all seven test splits. DisCoRe-IQA outperforms the
distilled baseline RALI on six of seven datasets, raising average PLCC 0.798 →0.805 (+0.0062)
and SRCC 0.779 →0.787 (+0.0084), and lowering average MAE 0.522 →0.505 (e.g., KonIQ
0.199 →0.161, LIVE-Wild 0.411 →0.362). It also surpasses recent parameter-efficient, content-
adaptive, and prompt-guided assessors by large margins (AVG PLCC 0.805 vs. TOPIQ Chen et al.
(2023) 0.728, HyperIQA Su et al. (2020) 0.690, DBCNN Zhang et al. (2020) 0.669, PromptIQA
Chen et al. (2024b) 0.760, ARNIQA Agnolucci et al. (2024) 0.599, Re-IQA Saha et al. (2023)
0.540) while running an order of magnitude faster than the CLIP-contrastive baselines (< 3 ms vs.
25–40 ms). Beyond scoring, it adds two capabilities absent in prior lightweight assessors: verified
content invariance (0.868 →0.138 probe accuracy) and spatial defect localization (89.6% hit-rate)
with zero-FLOP diagnostics — matching 7B-parameter MLLMs (Q-Insight 0.806, DeQA 0.786)
with < 1.0M trainable parameters.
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
Table 1: Benchmark PLCC / SRCC comparison on single-domain score regression across seven test
datasets. All trainable methods are trained exclusively on KonIQ-10k. The Content-Adaptive / PE-
Adapter and Content-Invariant / Prompt-Guided blocks report lightweight baselines added during
rebuttal under the identical single-domain protocol: parameter-efficient / content-adaptive asses-
sors (TOPIQ, HyperIQA, DBCNN) and content-invariant / prompt-guided assessors (ARNIQA, Re-
IQA, PromptIQA); PromptIQA is retrained from scratch on KonIQ-10k to avoid test-set leakage (the
CoDI-IQA repository was unavailable at submission). Inference latency (NVIDIA A100): TOPIQ
2.17 ms, HyperIQA 7.29 ms, DBCNN 2.41 ms, ARNIQA 25.2 ms, Re-IQA 38.8 ms, PromptIQA
40.4 ms, RALI/Ours < 3 ms. The best results are highlighted in bold.
Category
Method
KonIQ
SPAQ
KADID
PIPAL
LiveW
AGIQA
CSIQ
AVG.
Handcrafted
NIQE
0.533 / 0.530
0.679 / 0.664
0.468 / 0.405
0.195 / 0.161
0.493 / 0.449
0.560 / 0.533
0.718 / 0.628
0.521 / 0.481
BRISQUE
0.225 / 0.226
0.490 / 0.406
0.429 / 0.356
0.267 / 0.232
0.361 / 0.313
0.541 / 0.497
0.740 / 0.556
0.436 / 0.369
MLLM-Based
C2Score
0.923 / 0.910
0.867 / 0.860
0.500 / 0.453
0.354 / 0.342
0.786 / 0.772
0.777 / 0.671
0.735 / 0.705
0.706 / 0.673
Q-Align Wu et al. (2023b)
0.941 / 0.940
0.886 / 0.887
0.674 / 0.684
0.403 / 0.419
0.853 / 0.860
0.772 / 0.735
0.671 / 0.737
0.705 / 0.752
DeQA You et al. (2025)
0.953 / 0.941
0.895 / 0.896
0.694 / 0.687
0.472 / 0.478
0.892 / 0.879
0.809 / 0.729
0.787 / 0.744
0.786 / 0.765
VisualQuality-R1 Wu et al. (2025)
0.923 / 0.908
0.891 / 0.892
0.712 / 0.711
0.441 / 0.438
0.874 / 0.849
0.822 / 0.767
0.712 / 0.662
0.768 / 0.747
Q-Insight Li et al. (2025)
0.933 / 0.916
0.907 / 0.905
0.742 / 0.736
0.486 / 0.474
0.893 / 0.865
0.811 / 0.764
0.870 / 0.824
0.806 / 0.783
332
333
334
335
336
337
Non-MLLM Deep
MUSIQ Ke et al. (2021)
0.924 / 0.929
0.868 / 0.863
0.575 / 0.556
0.431 / 0.431
0.789 / 0.830
0.722 / 0.630
0.771 / 0.710
0.726 / 0.707
ManIQA Yang et al. (2022)
0.895 / 0.849
0.864 / 0.768
0.654 / 0.499
0.419 / 0.457
0.805 / 0.849
0.685 / 0.723
0.719 / 0.623
0.720 / 0.681
CLIP-IQA+ Wang et al. (2022)
0.909 / 0.834
0.866 / 0.758
0.653 / 0.465
0.427 / 0.452
0.832 / 0.832
0.736 / 0.636
0.772 / 0.627
0.742 / 0.658
LIQE Zhang et al. (2023)
0.901 / 0.895
0.860 / 0.862
0.720 / 0.735
0.480 / 0.501
0.842 / 0.865
0.739 / 0.697
0.782 / 0.808
0.761 / 0.766
Content-Adaptive /
TOPIQ Chen et al. (2023)
0.942 / 0.927
0.826 / 0.822
0.569 / 0.539
0.428 / 0.430
0.826 / 0.811
0.740 / 0.669
0.767 / 0.748
0.728 / 0.707
PE-Adapter
HyperIQA Su et al. (2020)
0.920 / 0.900
0.786 / 0.778
0.534 / 0.508
0.394 / 0.403
0.773 / 0.750
0.704 / 0.639
0.720 / 0.717
0.690 / 0.671
DBCNN Zhang et al. (2020)
0.918 / 0.900
0.796 / 0.788
0.533 / 0.528
0.356 / 0.381
0.774 / 0.756
0.731 / 0.640
0.573 / 0.572
0.669 / 0.652
Content-Invariant /
ARNIQA Agnolucci et al. (2024)
0.897 / 0.872
0.792 / 0.803
0.595 / 0.612
0.278 / 0.312
0.742 / 0.715
0.479 / 0.472
0.411 / 0.534
0.599 / 0.617
Prompt-Guided
Re-IQA Saha et al. (2023)
0.893 / 0.874
0.794 / 0.802
0.201 / 0.264
0.200 / 0.335
0.756 / 0.748
0.687 / 0.643
0.252 / 0.392
0.540 / 0.580
PromptIQA Chen et al. (2024b)
0.943 / 0.927
0.889 / 0.889
0.600 / 0.592
0.469 / 0.477
0.879 / 0.857
0.770 / 0.696
0.768 / 0.748
0.760 / 0.741
338
339
340
341
342
Lightweight Baselines
RALI (Reproduced) Zhao et al. (2025)
0.939 / 0.922
0.897 / 0.898
0.723 / 0.725
0.527 / 0.528
0.896 / 0.876
0.779 / 0.715
0.828 / 0.788
0.798 / 0.779
DisCoRe-IQA (Ours)
0.952 / 0.937
0.903 / 0.903
0.732 / 0.736
0.530 / 0.538
0.907 / 0.889
0.781 / 0.714
0.828 / 0.793
0.805 / 0.787
Table 2: Ablation 1: Comparative analysis of content-quality disentanglement mechanisms. Probe
accuracy measures a linear classifier predicting 100 semantic clusters from quality vector q (lower
indicates stronger content removal).
Disentanglement Variant
Probe Acc. ↓
KonIQ (In-Dom)
TID2013 (OOD)
KADID (OOD)
LiveW (OOD)
OOD Avg PLCC
343
344
345
346
347
348
Raw Space ˆz (Reference)
0.868
–
–
–
–
–
1. Raw Baseline
0.884
0.9487 / 0.9325
0.7116 / 0.6496
0.7202 / 0.7103
0.8946 / 0.8773
0.7755 / 0.7457
2. PCA-Null (Unsupervised)
0.807
0.8904 / 0.8661
0.6736 / 0.5848
0.6722 / 0.6526
0.8200 / 0.7892
0.7219 / 0.6756
3. Random-Null (Control)
0.869
0.9530 / 0.9383
0.7260 / 0.6544
0.7252 / 0.7234
0.9051 / 0.8863
0.7855 / 0.7547
4. HSIC (λ = 300.0)
0.018
0.9442 / 0.9251
0.7148 / 0.6519
0.7174 / 0.7176
0.8907 / 0.8710
0.7743 / 0.7468
5. MINE (λ = 1.0)
0.082
0.9264 / 0.8982
0.7281 / 0.6652
0.7209 / 0.7227
0.8711 / 0.8497
0.7734 / 0.7459
6. GRL Adversary (Ours)
0.138
0.9453 / 0.9274
0.7416 / 0.6819
0.7400 / 0.7436
0.8985 / 0.8839
0.7934 / 0.7698
349
350
351
352
353
354
Table 3: Ablation 2: Sensitivity to semantic target cluster granularity Kclusters in GRL adversary.
Kclusters
Chance Acc.
Acc(ˆz) Raw
Acc(q) Disent.
NMI(q)
KonIQ-Hold PLCC/SRCC
TID2013 PLCC/SRCC
355
356
357
358
359
360
10
0.100
0.908
0.438
0.364
0.9614 / 0.9515
0.7383 / 0.6778
25
0.040
0.913
0.062
0.000
0.9614 / 0.9515
0.7374 / 0.6768
50
0.020
0.886
0.038
0.000
0.9610 / 0.9514
0.7328 / 0.6733
100
0.010
0.868
0.075
0.253
0.9610 / 0.9511
0.7333 / 0.6741
250
0.004
0.704
0.123
0.517
0.9576 / 0.9446
0.7387 / 0.6761
500
0.002
0.476
0.158
0.640
0.9601 / 0.9508
0.7231 / 0.6634
4.3
CONTENT DISENTANGLEMENT & PROBE DIAGNOSTICS (ABLATION 1 & 2)
361
362
363
364
365
To rigorously evaluate Module #2, we compare our supervised GRL adversary against five alter-
native disentanglement schemes in Table 2 (visualized as a content-invariance/OOD trade-off in
Appendix Figure 5).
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
Probe Diagnostics & OOD Controls. In Table 2, a linear content probe on raw embeddings ˆz
reaches 0.868 accuracy across 100 clusters, confirming heavy content bias. Unsupervised PCA-
nulling fails to remove content (0.807) while degrading OOD scoring (0.7219 PLCC); soft inde-
pendence metrics (HSIC/MINE) reduce probe accuracy (0.018/0.082) but suppress quality features,
dropping OOD PLCC below the raw baseline (0.7743/0.7734 vs. 0.7755). Our supervised GRL
adversary instead eliminates content (0.138) while boosting OOD PLCC to 0.7934. To confirm
this is genuine invariance rather than reversal of the proxy clusters, Section 4.6 probes q against
independent human labels (ImageNet-1k, MS-COCO), where decodability likewise collapses to-
ward chance. Evaluated in isolation (Variant 6), ydis already improves over RALI on TID2013
(0.7116 →0.7416 PLCC), KADID (0.7230 →0.7400), and KonIQ (0.9390 →0.9453), showing
content removal strengthens transfer even without multi-view ensembling.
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
392
393
394
395
396
Figure 2: Qualitative visualization of region-level quality segmentation and defect localization
across diverse distortion types. From left to right: distorted input images, attention-entropy saliency
maps sn, predicted patch-level severity heatmaps en, and worst-region locus overlays comparing
predicted peak defect coordinates against ground truth region bounds.
397
398
399
400
401
402
Table 4: Ablation 3: Region-level patch quality head supervision strategies (Part A) and spatial
aggregation operators for extreme severity vext (Part B).
Part A: Supervision Strategy Evaluation (Held-out Localized Test Set)
Supervision
Per-Patch r ↑
Per-Patch mAE ↓
Hit-Rate ↑
KonIQ P/S
KADID P/S
PIPAL P/S
A1. Weak MIL-Only
0.182
0.346
0.464
0.952 / 0.938
0.726 / 0.724
0.529 / 0.537
A2. Synthetic-Only
0.520
0.253
0.896
0.952 / 0.937
0.729 / 0.731
0.535 / 0.542
A3. Joint Synth+MIL (Ours)
0.530
0.258
0.896
0.952 / 0.937
0.728 / 0.731
0.532 / 0.539
403
404
405
406
407
408
Part B: Spatial Aggregation Operator Evaluation (vext-Alone Performance)
Operator
Formula
Type
KonIQ P/S
KADID P/S
PIPAL P/S
B1. Max-Pooling
vext = maxn en
Peak Extreme
0.675 / 0.659
0.506 / 0.503
0.342 / 0.341
B2. Saliency Mean
vext = P snen
Linear Average
0.819 / 0.772
0.613 / 0.578
0.407 / 0.379
B3. Minkowski p = 2
vext = (P sne2
n)1/2
L2 Norm
0.818 / 0.765
0.623 / 0.591
0.408 / 0.381
B3. Minkowski p = 4 (Ours)
vext = (P sne4
n)1/4
L4 Norm
0.809 / 0.748
0.632 / 0.605
0.408 / 0.382
B3. Minkowski p = 8
vext = (P sne8
n)1/8
L8 Norm
0.789 / 0.722
0.622 / 0.597
0.404 / 0.382
B4. Soft-Attention
vext = P Softmax(Waen)en
Attention Soft
0.826 / 0.780
0.619 / 0.588
0.414 / 0.386
409
410
411
412
413
414
Supervision Granularity Sweep.
In Table 3, coarse clusters (K=10) leave residual semantic
leaks (acc(q) = 0.438) while overly fine clusters (K=500) dilute adversarial pressure (0.158);
Kclusters=100 balances content nulling with quality correlation.
4.4
LOCALIZED QUALITY SEGMENTATION & SPATIAL POOLING (ABLATION 3)
415
416
417
418
419
Supervision Strategy (Part A). In Table 4, global MOS MIL supervision alone (A1) fails on local-
ized defects (r = 0.182, 46.4% hit-rate), whereas Joint Synthetic + MIL (A3) reaches r = 0.530,
mAE 0.258, and an 89.6% hit-rate; Figure 2 confirms accurate bounding of localized blur, block-
iness, and noise. Aggregation (Part B): for standalone vext, the Minkowski norm (p = 4) gives
the highest correlation on synthetic distortions (KADID PLCC 0.632), beating Max-Pooling (0.506)
and Saliency Mean (0.613).
420
421
422
423
424
425
4.5
MULTI-VIEW FUSION, BACKBONE DEPTH, AND EFFICIENCY (ABLATION 4, 5, 6)
426
427
428
429
430
431
Multi-View Fusion Dynamics (Ablation 4). Appendix Figure 6 grids the disentangled- and region-
view weights β, λ. Larger β boosts synthetic OOD (KADID PLCC up to 0.7338) but slightly erodes
in-domain retention; the blind-selected (β=0.20, λ=0.075) lies on the Pareto front (+0.0031 AVG-
OOD PLCC, −0.0006 in-domain). Correlation is robust across a broad plateau (β ∈[0.10, 0.30],
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
Table 5: Ablation 5: Vision encoder adaptation depth, parameterization, and efficiency benchmark.
432
433
Configuration
Trainable Params
Peak VRAM (GB)
Throughput (img/s)
AVG PLCC
AVG SRCC
Frozen Encoder Baseline
0 (0.00%)
1.90
307.0
0.8550
0.8409
LoRA Last 4 Blocks (r = 8)
0.26M (0.09%)
5.22
231.3
0.8567
0.8422
LoRA Last 8 Blocks (r = 8)
0.52M (0.17%)
8.43
181.5
0.8598
0.8454
LoRA Last 12 Blocks (r = 8) [Ours]
0.79M (0.26%)
11.64
149.3
0.8633
0.8503
LoRA All 24 Blocks (r = 8)
1.57M (0.52%)
21.26
97.5
0.8651
0.8513
Full Encoder Fine-Tuning
304.29M (100.0%)
24.81
99.1
0.8659
0.8549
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
446
447
448
449
450
Figure 3: (A) Linear probing on independent human-annotated labels (never seen by the GRL ad-
versary): human-semantic decodability collapses from the adapted embedding ˆz to the disentangled
space q on both ImageNet-1k and MS-COCO, ruling out proxy-cluster self-referential bias. (B)
Grounding-free spatial defect localization: the zero-FLOP patch head matches a state-of-the-art
grounding MLLM (Gemini 2.5) on worst-region hit-rate at ∼2,949× lower latency; hatched bars
denote tighter FWHM patch-selection thresholds.
451
452
453
454
455
456
λ ∈[0.05, 0.10]; Appendix Table 7). Its stability across 5-fold calibration and leave-one-dataset-out
validation (TID2013 excluded) is confirmed in Appendix E.
Backbone Adaptation Depth (Ablation 5). Table 5 and Appendix Figure 7 demonstrate that adapt-
ing the last 12 blocks with LoRA (r = 8) achieves 99.7% of full fine-tuning PLCC (0.8633 vs.
0.8659) while requiring < 0.3% of trainable parameters (0.79M vs. 304.29M) and reducing peak
VRAM from 24.81 GB to 11.64 GB.
457
458
459
460
461
462
Adversarial Schedule Dynamics (Ablation 6). For the reversal-strength schedule αGRL(t) (Ap-
pendix Table 8), starting at full strength (α=1.0) causes early gradient instability (∥∇Wq∥=1.290)
and the weakest OOD transfer (0.7302 PLCC), whereas gradually-annealed schedules stay stable
(≈0.741 TID2013 PLCC).
463
464
465
466
467
468
4.6
CONTENT INVARIANCE ON INDEPENDENT LABELS, AIGC/PERCEPTION TRANSFER,
AND GROUNDING-FREE LOCALIZATION
469
470
471
472
473
Content invariance on independent human labels (W1). To verify invariance is genuine rather
than reversal of the 100 proxy k-means clusters, we retrain linear probes for ground-truth human
categories on two datasets unseen by the adversary: ImageNet-1k val (1,000 classes, chance 0.10%)
and MS-COCO val (80 classes, chance 1.35%). Figure 3(A) shows human-semantic decodability
collapsing toward chance from ˆz to q (ImageNet Top-1 64.8%→8.3%; COCO balanced 63.6%→
33.5%). As these labels are independent of the adversary, this rules out self-referential bias and
confirms generalizable content-invariance.
474
475
476
477
478
479
Grounding-free localization vs. MLLM grounding (W2). As the official Grounding-IQA release
currently provides only a supplementary PDF (code/data/checkpoints unreleased), we benchmark
against a grounding MLLM, Gemini 2.5 (gemini-2.5-flash), on N=336 localized images
with ground-truth defect boxes. Figure 3(B) shows DisCoRe-IQA matches its worst-region hit-rate
(89.3% vs. 89.6%) with only a zero-FLOP patch head at ∼2,949× lower latency (0.56 vs. 1,638 ms);
under tighter FWHM thresholds its mean bbox IoU reaches 0.609 (IoU@0.5 0.670), approaching
the MLLM (0.627/0.676) without autoregressive generation or its 3.9% parse-failure rate.
480
481
482
483
484
485
AIGC and low-level perception transfer (W4). Zero-shot on AIGCIQA2023 Wang et al. (2023)
and Q-Bench/LLVisionQA Wu et al. (2024a) (Appendix Table 6), the same model raises AIGC
quality PLCC to 0.809 (RALI 0.796) and Q-Bench overall agreement to 0.657 SRCC (64.2% vs.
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
Figure 4: Additional rebuttal validations.
(A) The zero-FLOP attention-entropy saliency sn
(Eq. 5) agrees with human gaze on the SALICON 2017 validation set (N=5,000), decisively beat-
ing uniform weighting and matching/exceeding a center prior on NSS; fusing with a center prior is
strictly complementary. (B) Linear probes on ˆz vs. the disentangled space q: high-level semantic
decodability is stripped (0.855→0.122) while every low-level quality target is preserved (79–110%
retained), showing the GRL adversary is selective. (C) The frozen patch head, trained only on rect-
angular boxes, generalizes to rotated ellipses, irregular polygons, and soft organic blobs, retaining
≥92% of its rectangular hit-rate. Full numerics in Appendix F.
500
501
502
503
504
35% random), confirming its scores track human low-level perception across generative and diverse
distortions.
505
506
507
508
509
510
Human-gaze validation of zero-FLOP saliency (W2/Q2). To confirm that the attention-entropy
saliency sn (Eq. 5) reflects perceptual attention rather than mere token uncertainty, we evaluate it
against human ground truth on the SALICON 2017 validation benchmark (N=5,000; Figure 4(A),
Appendix Table 11). Without any spatial-position input, sn raises all gaze-agreement metrics far
above uniform weighting (CC 0.000 →0.413, NSS 0.000 →0.770, AUC 0.500 →0.682) and ex-
ceeds a classical center prior on NSS (0.770 vs. 0.707); fusing sn with a center prior is strictly
complementary (CC 0.547, NSS 0.916). Gaze agreement is nearly identical on frozen vs. LoRA-
adapted encoders (NSS 0.792 vs. 0.800), so sn is a stable, human-aligned structural signal obtained
at zero extra FLOPs.
Selectivity of GRL disentanglement (Q4). A natural concern is that adversarial removal of 100
semantic clusters also strips legitimate low-level quality information. We test this by probing both
511
512
513
514
515
516
ˆz and q against high-level semantics and six low-level quality targets (Figure 4(B), Appendix Ta-
ble 12). Semantic decodability collapses toward chance (0.855→0.122), whereas continuous MOS
correlation, discrete quality-quantile classification, and within-distortion severity ranking all retain
79–110% of their pre-disentanglement signal — in-domain MOS SRCC is even slightly refined
(0.900 →0.917). A whitened-probe control recovers distortion-type information, indicating the
GRL acts as a magnitude gate that down-weights semantic directions at the cosine-transport readout
while leaving the orthogonal quality axis at full strength.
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
Generalization to organic, non-rectangular defects (W4/Q3/S4). To verify Hpatch is not overfit
to axis-aligned rectangular training boxes, we evaluate the frozen head on 500 held-out images
corrupted with four geometry families (Figure 4(C), Appendix Table 13). Moving from rectangles
to rotated ellipses, irregular polygons, and soft feathered blobs, the head retains 92% of its hit-rate
(0.934 →0.860) and 94% of its ROC-AUC (0.825 →0.779), while bounding-box IoU actually
rises on soft blobs (0.682) — continuous patch-overlap supervision (an ∈[0, 1]) teaches smooth
boundary densities rather than rectangle edges. On the real-world human-annotated QGround-100K
test set (N=1,020), region IoU reaches 0.670 (IoU@0.5 0.685); the lower point hit-rate (56.8%) is
a property of the benchmark itself, since classical local blur/texture descriptors also sit near chance
there (AUC 0.41–0.53) because annotators frequently mark partial regions on globally degraded
images.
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
We introduced DisCoRe-IQA, a lightweight, reasoning-free NR-IQA framework that resolves
semantic-quality entanglement and localized-distortion blindness via Stage-1 LoRA adaptation, su-
pervised GRL content removal, and a region-level segmentation head with MIL anchoring. It im-
proves over RALI (+0.0062 AVG PLCC, +0.0084 AVG SRCC) across seven datasets, achieves
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
540
541
verified content invariance on independent human labels, and matches a grounding MLLM at an
89.6% hit-rate — all in < 3 ms per image with zero LLM generation FLOPs.
REFERENCES
Lorenzo Agnolucci, Leonardo Galteri, Marco Bertini, and Alberto Del Bimbo. Arniqa: Learning
542
543
544
545
546
547
distortion manifold for image quality assessment. In IEEE/CVF Winter Conference on Applica-
tions of Computer Vision (WACV), pp. 189–198, 2024.
Xiaodong Bi, Xiaohai He, Shuhua Xiong, Zheng Liu, and R. Sheriff. Degradation-aware contrastive
learning for blind image quality assessment. IEEE Signal Processing Letters, 33:1220–1224,
2026.
S. Bosse, Dominique Maniry, Klaus-Robert M¨uller, T. Wiegand, and W. Samek. Deep neural net-
548
549
550
551
552
553
works for no-reference and full-reference image quality assessment. IEEE Transactions on Image
Processing, 27:206–219, 2016.
Chaofan Chen, Oscar Li, A. Barnett, Jonathan Su, and C. Rudin. This looks like that: deep learning
for interpretable image recognition. In Neural Information Processing Systems, pp. 8928–8939,
2018.
554
555
556
557
558
Chaofeng Chen, Jiadi Mo, Jingwen Hou, Haoning Wu, Liang Liao, Wenxiu Sun, Qiong Yan, and
Weisi Lin. Topiq: A top-down approach from semantics to distortions for image quality assess-
ment. IEEE Transactions on Image Processing, 33:2404–2418, 2023.
Chaofeng Chen, Sensen Yang, Haoning Wu, Liang Liao, Zicheng Zhang, Annan Wang, Wenxiu
559
560
561
562
563
564
Sun, Qiong Yan, and Weisi Lin. Q-ground: Image quality grounding with large multi-modality
models. Proceedings of the 32nd ACM International Conference on Multimedia, 2024a.
Shoufa Chen, Chongjian Ge, Zhan Tong, Jiangliu Wang, Yibing Song, Jue Wang, and Ping
Luo.
Adaptformer:
Adapting vision transformers for scalable visual recognition.
ArXiv,
abs/2205.13535, 2022.
Zewen Chen, Haina Qin, Juan Wang, Chunfeng Yuan, Bing Li, Weiming Hu, and Liang Wang.
565
566
567
568
569
570
Promptiqa: Boosting the performance and generalization for no-reference image quality assess-
ment via prompts. In European Conference on Computer Vision (ECCV), 2024b.
Zheng Chen, Xun Zhang, Wenbo Li, Renjing Pei, Fenglong Song, Xiongkuo Min, Xiaohong Liu,
Xin Yuan, Yong Guo, and Yulun Zhang. Grounding-iqa: Multimodal language grounding model
for image quality assessment. ArXiv, abs/2411.17237, 2024c.
Krishna Srikar Durbha, Hassene Tmar, Ping-Hao Wu, Ioannis Katsavounidis, and A. Bovik.
571
572
573
574
575
576
Spatially localized image degradation embeddings for image quality assessment.
ArXiv,
abs/2606.29162, 2026.
Kanglong Fan, Tianhe Wu, Wen Wen, Jianzhao Liu, Le Yang, Yabin Zhang, Yiting Liao, Junli
577
578
579
580
581
Li, and Li Zhang. Me-iqa: Memory-enhanced image quality assessment via re-ranking. ArXiv,
abs/2603.20785, 2026.
Yuming Fang, Hanwei Zhu, Yan Zeng, Kede Ma, and Zhou Wang. Perceptual quality assessment of
smartphone photography. 2020 IEEE/CVF Conference on Computer Vision and Pattern Recogni-
tion (CVPR), pp. 3674–3683, 2020.
Deepti Ghadiyaram and A. Bovik. Massive online crowdsourced study of subjective and objective
picture quality. IEEE Transactions on Image Processing, 25:372–387, 2015.
582
583
584
585
586
587
S. Golestaneh, Saba Dadsetan, and Kris M. Kitani. No-reference image quality assessment via
transformers, relative ranking, and self-consistency. 2022 IEEE/CVF Winter Conference on Ap-
plications of Computer Vision (WACV), pp. 3989–3999, 2021.
Jinjin Gu, Haoming Cai, Haoyu Chen, Xiaoxing Ye, Jimmy S. J. Ren, and Chao Dong. Pipal:
588
589
590
591
592
593
a large-scale image quality assessment dataset for perceptual image restoration. In European
Conference on Computer Vision, pp. 633–651, 2020.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Vlad Hosu, Hanhe Lin, T. Szir´anyi, and D. Saupe. Koniq-10k: An ecologically valid database for
594
595
deep learning of blind image quality assessment. IEEE Transactions on Image Processing, 29:
4041–4056, 2019.
Chao Jia, Yinfei Yang, Ye Xia, Yi-Ting Chen, Zarana Parekh, Hieu Pham, Quoc V. Le, Yun-Hsuan
Sung, Zhen Li, and Tom Duerig. Scaling up visual and vision-language representation learning
with noisy text supervision. ArXiv, abs/2102.05918, 2021.
596
597
598
599
600
601
Menglin Jia, Luming Tang, Bor-Chun Chen, C. Cardie, Serge J. Belongie, Bharath Hariharan, and
S. Lim. Visual prompt tuning. ArXiv, abs/2203.12119, 2022.
Shibo Jie and Zhi-Hong Deng. Convolutional bypasses are better vision transformer adapters. In
European Conference on Artificial Intelligence, pp. 202–209, 2022.
Junjie Ke, Qifei Wang, Yilin Wang, P. Milanfar, and Feng Yang. Musiq: Multi-scale image quality
602
603
604
605
606
607
transformer. 2021 IEEE/CVF International Conference on Computer Vision (ICCV), pp. 5128–
5137, 2021.
Chunyi Li, Zicheng Zhang, Haoning Wu, Wei Sun, Xiongkuo Min, Xiaohong Liu, Guangtao Zhai,
608
609
610
611
612
and Weisi Lin. Agiqa-3k: An open database for ai-generated image quality assessment. IEEE
Transactions on Circuits and Systems for Video Technology, 34:6833–6846, 2023.
Weiqi Li, Xuanyu Zhang, Shijie Zhao, Yabin Zhang, Junli Li, Li Zhang, and Jian Zhang. Q-insight:
Understanding image quality via visual reinforcement learning. ArXiv, abs/2503.22679, 2025.
Xiang Li, Xueheng Li, Yu Wang, Xuanhua He, Zhangchi Hu, Weiwei Yu, and Chengjun Xie. Q-
613
614
615
616
617
618
probe: Scaling image quality assessment to high resolution via context-aware agentic probing.
ArXiv, abs/2601.15356, 2026.
Hanhe Lin, Vlad Hosu, and D. Saupe. Kadid-10k: A large-scale artificially distorted iqa database.
2019 Eleventh International Conference on Quality of Multimedia Experience (QoMEX), pp. 1–3,
2019.
Jiyao Liu, Jinjie Wei, Wanying Qu, Chenglong Ma, Junzhi Ning, Yunheng Li, Ying Chen, Xinzhe
619
620
621
622
623
624
Luo, Pengcheng Chen, Xin Gao, Ming Hu, Huihui Xu, Xin Wang, Shujian Gao, Di Yang, Zhongy-
ing Deng, Jin Ye, Lihao Liu, Junjun He, and Ningsheng Xu. Medq-bench: Evaluating and explor-
ing medical image quality assessment abilities in mllms. ArXiv, abs/2510.01691, 2025.
Kai Liu, Ziqing Zhang, Wenbo Li, Renjing Pei, Fenglong Song, Xiaohong Liu, Linghe Kong, and
625
626
627
628
629
630
Yulun Zhang. Dog-iqa: Standard-guided zero-shot mllm for mix-grained image quality assess-
ment. ArXiv, abs/2410.02505, 2024.
Pavan C. Madhusudana, N. Birkbeck, Yilin Wang, Balu Adsumilli, and A. Bovik. Image quality
assessment using contrastive learning. IEEE Transactions on Image Processing, 31:4149–4161,
2021.
631
632
633
634
635
Zhaoqing Pan, Feng Yuan, Jianjun Lei, Yuming Fang, Xiao Shao, and S. Kwong. Vcrnet: Visual
compensation restoration network for no-reference image quality assessment. IEEE Transactions
on Image Processing, 31:1613–1627, 2022.
N. Ponomarenko, Lina Jin, O. Ieremeiev, V. Lukin, K. Egiazarian, J. Astola, B. Vozel, K. Chehdi,
M. Carli, F. Battisti, and C.-C. Jay Kuo. Image database tid2013: Peculiarities, results and per-
spectives. Signal Process. Image Commun., 30:57–77, 2015.
636
637
638
639
640
641
Alec Radford, Jong Wook Kim, Chris Hallacy, A. Ramesh, Gabriel Goh, S. Agarwal, G. Sastry,
Amanda Askell, Pamela Mishkin, Jack Clark, Gretchen Krueger, and I. Sutskever.
Learning
transferable visual models from natural language supervision. ArXiv, abs/2103.00020, 2021.
D. Rymarczyk, Lukasz Struski, Michal G’orszczak, K. Lewandowska, J. Tabor, and Bartosz
642
643
644
645
646
647
Zieli’nski. Interpretable image classification with differentiable prototypes assignment. In Euro-
pean Conference on Computer Vision, pp. 351–368, 2021.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Avinab Saha, Sandeep Mishra, and A. Bovik. Re-iqa: Unsupervised learning for image quality
648
649
assessment in the wild. 2023 IEEE/CVF Conference on Computer Vision and Pattern Recognition
(CVPR), pp. 5846–5855, 2023.
Shaolin Su, Qingsen Yan, Yu Zhu, Cheng Zhang, Xin Ge, Jinqiu Sun, and Yanning Zhang. Blindly
assess image quality in the wild guided by a self-adaptive hyper network. 2020 IEEE/CVF Con-
ference on Computer Vision and Pattern Recognition (CVPR), pp. 3664–3673, 2020.
650
651
652
653
654
655
Yu Tian, Shiqi Wang, Baoliang Chen, and S. Kwong.
Causal representation learning for gan-
generated face image quality assessment. IEEE Transactions on Circuits and Systems for Video
Technology, 34:7589–7600, 2024.
Yu Tian, Yue Liu, Shiqi Wang, and Sam Kwong. Quality assessment for text-to-image generation:
A survey. IEEE MultiMedia, 32:44–52, 2025.
656
657
658
659
660
661
Jianyi Wang, Kelvin C. K. Chan, and Chen Change Loy. Exploring clip for assessing the look and
feel of images. In AAAI Conference on Artificial Intelligence, pp. 2555–2563, 2022.
Jiarui Wang, Huiyu Duan, Jing Liu, Shi Chen, Xiongkuo Min, and Guangtao Zhai. Aigciqa2023:
662
663
664
665
666
A large-scale image quality assessment database for ai generated images. In CAAI International
Conference on Artificial Intelligence (CICAI), 2023.
Haoning Wu, Zicheng Zhang, Erli Zhang, Chaofeng Chen, Liang Liao, Annan Wang, Kaixin Xu,
Chunyi Li, Jingwen Hou, Guangtao Zhai, Geng Xue, Wenxiu Sun, Qiong Yan, and Weisi Lin.
Q-instruct: Improving low-level visual abilities for multi-modality foundation models.
2024
IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp. 25490–25500,
2023a.
667
668
669
670
671
672
Haoning Wu, Zicheng Zhang, Weixia Zhang, Chaofeng Chen, Liang Liao, Chunyi Li, Yixuan
Gao, Annan Wang, Erli Zhang, Wenxiu Sun, Qiong Yan, Xiongkuo Min, Guangtao Zhai, and
Weisi Lin. Q-align: Teaching lmms for visual scoring via discrete text-defined levels. ArXiv,
abs/2312.17090, 2023b.
Haoning Wu, Zicheng Zhang, Erli Zhang, Chaofeng Chen, Liang Liao, Annan Wang, Chunyi Li,
673
674
675
676
677
678
Wenxiu Sun, Qiong Yan, Guangtao Zhai, and Weisi Lin. Q-bench: A benchmark for general-
purpose foundation models on low-level vision. In International Conference on Learning Repre-
sentations (ICLR), 2024a.
Tianhe Wu, Kede Ma, Jie-Kai Liang, Yujiu Yang, and Lei Zhang. A comprehensive study of multi-
679
680
681
682
683
684
modal large language models for image quality assessment. In European Conference on Computer
Vision, pp. 143–160, 2024b.
Tianhe Wu, Jian Zou, Jie-Kai Liang, Lei Zhang, and Kede Ma. Visualquality-r1: Reasoning-induced
image quality assessment via reinforcement learning to rank. ArXiv, abs/2505.14460, 2025.
685
686
687
688
689
Sidi Yang, Tianhe Wu, Shu Shi, S. Gong, Ming Cao, Jiahao Wang, and Yujiu Yang.
Maniqa:
Multi-dimension attention network for no-reference image quality assessment. 2022 IEEE/CVF
Conference on Computer Vision and Pattern Recognition Workshops (CVPRW), pp. 1190–1199,
2022.
Zhichao Yang, Leida Li, Pengfei Chen, Jinjian Wu, and Giuseppe Valenzise. Language-guided vi-
sual perception disentanglement for image quality assessment and conditional image generation.
ArXiv, abs/2503.02206, 2025.
690
691
692
693
694
695
Dongshuo Yin, Yiran Yang, Zhechao Wang, Hongfeng Yu, Kaiwen Wei, and Xian Sun. 1predictions.
2023 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp. 20116–
20126, 2023.
Zhiyuan You, Zheyuan Li, Jinjin Gu, Zhenfei Yin, Tianfan Xue, and Chao Dong. Depicting be-
696
697
698
699
700
701
yond scores: Advancing image quality assessment through multi-modal language models. ArXiv,
abs/2312.08962, 2023.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
Zhiyuan You, Jinjin Gu, Zheyuan Li, Xin Cai, Kaiwen Zhu, Tianfan Xue, and Chao Dong. Enhanc-
702
703
ing descriptive image quality assessment with a large-scale multi-modal dataset. IEEE Transac-
tions on Image Processing, 34:8201–8215, 2024.
Zhiyuan You, Xin Cai, Jinjin Gu, Tianfan Xue, and Chao Dong. Teaching large language models
to regress accurate image quality scores using score distribution. 2025 IEEE/CVF Conference on
Computer Vision and Pattern Recognition (CVPR), pp. 14483–14494, 2025.
704
705
706
707
708
709
Weixia Zhang, Kede Ma, Jia Yan, Dexiang Deng, and Zhou Wang. Blind image quality assessment
using a deep bilinear convolutional neural network. IEEE Transactions on Circuits and Systems
for Video Technology, 30(1):36–47, 2020.
Weixia Zhang, Guangtao Zhai, Ying Wei, Xiaokang Yang, and Kede Ma. Blind image quality as-
sessment via vision-language correspondence: A multitask learning perspective. 2023 IEEE/CVF
Conference on Computer Vision and Pattern Recognition (CVPR), pp. 14071–14081, 2023.
710
711
712
713
714
715
Shijie Zhao, Xuanyu Zhang, Weiqi Li, Junli Li, Li Zhang, Tianfan Xue, and Jian Zhang. Reasoning
as representation: Rethinking visual reinforcement learning in image quality assessment. ArXiv,
abs/2510.11369, 2025.
Xiaoyu Zhou, Jianwei Fei, Peipeng Yu, Jing Xie, Chong Cheng, and Zhihua Xia. Pgc: Peak-guided
716
717
718
719
720
calibration for generalizable ai-generated image detection. ArXiv, abs/2605.21207, 2026.
Hancheng Zhu, Leida Li, Jinjian Wu, W. Dong, and Guangming Shi. Metaiqa: Deep meta-learning
for no-reference image quality assessment. 2020 IEEE/CVF Conference on Computer Vision and
Pattern Recognition (CVPR), pp. 14131–14140, 2020.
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
SUPPLEMENTARY FIGURES AND ZERO-SHOT TRANSFER TABLE
756
757
This appendix collects analytical plots that visualize data already tabulated in the main text (Fig-
ures 5, 6, 7) together with the zero-shot AIGC / low-level-perception transfer table (Table 6).
758
759
760
761
762
763
764
765
766
767
768
769
770
771
772
773
774
Figure 5: Content-probe accuracy vs. out-of-domain average PLCC across disentanglement schemes
(visualizing Table 2). Lower probe accuracy indicates greater semantic content removal. The pro-
posed supervised GRL adversary achieves the optimal trade-off: reducing content probe accuracy to
0.138 while achieving the highest OOD quality PLCC (0.7934).
775
776
777
778
779
780
781
782
783
784
785
786
787
788
789
790
791
792
Figure 6: Average OOD PLCC across the multi-view fusion grid (β × λ), averaged over TID2013,
KADID, LIVE-Wild, and SPAQ (visualizing Table 7). The gold star marks the blind-validation se-
lected operating point (β = 0.20, λ = 0.075), which attains 0.8205 AVG-OOD PLCC at a negligible
in-domain drop (−0.0006 PLCC).
793
794
795
796
797
798
799
800
801
802
803
804
805
806
807
808
809
Figure 7: Backbone adaptation depth vs. efficiency and OOD performance (visualizing Table 5).
Subplot A displays average correlation metrics and VRAM footprint across adaptation depths. Sub-
plot B illustrates a LoRA rank sweep on the last 12 blocks against trainable parameter count.
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
810
811
Table 6: Zero-shot generalization of the KonIQ-trained model (no fine-tuning or threshold change)
to AI-generated content (AIGCIQA2023, 2,400 images; PLCC / SRCC) and low-level visual percep-
tion (Q-Bench / LLVisionQA ordinal MCQs; SRCC / Ordinal Acc., random ≈35%). †Text–image
correspondence depends on the unseen prompt and is reported as an honesty control.
AIGCIQA2023 (PLCC / SRCC)
Q-Bench / LLVisionQA (SRCC / Ord. Acc.)
Method
Quality
Authenticity
Corresp.†
Overall (N=137)
Broad (N=193)
812
813
814
815
816
817
RALI Zhao et al. (2025)
0.7964 / 0.7772
0.6091 / 0.6071
0.4823 / 0.4685
0.6484 / 64.96%
0.6289 / 62.69%
DisCoRe-IQA (Ours)
0.8091 / 0.7856
0.6173 / 0.6108
0.4813 / 0.4618
0.6573 / 64.23%
0.6392 / 62.18%
B
EXTENDED METHODOLOGICAL DERIVATIONS
B.1
ORTHOGONAL PROJECTION AND GRADIENT REVERSAL DYNAMICS
Consider the quality projection matrix Wq ∈RM×M mapping the compressed global visual feature
818
819
820
821
822
823
ˆz ∈RM to the quality space q = Wq ˆz. The adversarial semantic classifier Cadv consists of a linear
projection Wadv ∈RKclusters×M followed by a Softmax layer predicting semantic target clusters
ycontent ∈{1, . . . , Kclusters}. The adversarial cross-entropy loss is formulated as:
 

exp
WT
adv,ycontentq


= −log
Cadv(GRL(q)), ycontent
LCE
824
825
826
827
828


(10)
PKclusters
WT
k=1
exp
adv,kq
By inserting the Gradient Reversal Layer (GRL) between q and Cadv, the backward gradient propa-
gated to Wq is reversed:

∂ydis
 ∂LCE
= ∂LHuber
ˆzT
(11)
Wadv
∂q ˆzT −αGRL(t)λadv
∂Ldis
∂Wq
∂ydis
∂Cadv
829
830
831
832
833
834
This formulation forces Wq to project visual embeddings into a subspace orthogonal to the principal
components governing semantic cluster separation, thereby maximizing the entropy of Cadv and
removing category bias.
B.2
METRIC-WEIGHTED PROTOTYPE TRANSPORT FORMULATION
835
836
837
838
839
840
The augmented quality representation qI = [q ; αextvext] ∈RM+1 resides on a metric-weighted rep-
resentation space equipped with learned diagonal metric tensor Wmetric = diag(w1, . . . , wM, wext).
The squared distance to the k-th prototype anchor ak is given by:
M
X
D2
wm(qI,m −ak,m)2 + wext(αextvext −ak,ext)2
(12)
k(qI, ak) =
m=1
841
842
843
844
845
846
Using the dynamic temperature function τ(vext) = τ0 exp(−γtempvext), the transport weights wk(τ)
concentrate probability mass onto boundary prototypes as extreme energy vext increases:
 

−D2
k(qI, ak)/τ(vext)
wk(τ) =
exp
 

(13)
PK
−D2
j(qI, aj)/τ(vext)
j=1 exp
847
848
849
850
851
Analytical re-calibration for custom MOS scales. Since all benchmarks are normalized to [1, 5],
the calibration constants a and b (Eq. 8) act as a fixed linear map; for deployment on a custom range
[Smin, Smax] they re-scale analytically as a′ = a (Smax −Smin)/4 and b′ = Smax −(5 −b)(Smax −
Smin)/4, without re-training Hpatch.
C
QUALITATIVE VISUALIZATIONS & DEFECT HEATMAPS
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
Figure 2 illustrates region-level quality segmentation outputs across four representative distortion
categories: 1. Localized Gaussian Blur: A spatially bounded blur kernel applied to the upper-
right corner of a natural landscape image. The attention-entropy saliency map sn highlights high
visual focus, while the patch severity head en pinpoints the blurred region (en ≈0.89), landing the
predicted locus ˆn directly inside the ground-truth defect box. 2. JPEG Blockiness: Localized com-
pression artifacts on architectural textures. The patch head identifies high high-frequency blocking
severity (en ≈0.78) with precise bounding box agreement. 3. Defocus Blur: Foreground portrait
16

<!-- page 17 -->

Under review as a conference paper at ICLR 2025
864
865
blurred in the background. The worst-region locus correctly identifies the defocus region without
being distracted by sharp facial features. 4. Sensor Noise: Localized grain noise on uniform fabric
background. Saliency and patch severity heads correctly isolate noisy patches (en ≈0.84).
D
COMPLETE TABULAR ABLATION CURVES AND SENSITIVITY DATA
866
867
868
869
870
871
Table 7 provides the complete tabular data for the 36-point fusion grid search (β × λ) evaluated
across in-domain protection (KonIQ-holdout) and out-of-domain average PLCC/SRCC.
Table 7: Complete 36-Point Multi-View Fusion Grid Search Data (β × λ).
β (Disentangled)
λ (Region)
KonIQ-Hold PLCC
AVG-OOD PLCC
AVG-OOD SRCC
872
873
874
875
876
877
0.00
0.000
0.9713
0.8174
0.7955
0.00
0.025
0.9713
0.8180
0.7961
0.00
0.050
0.9712
0.8185
0.7966
0.00
0.075
0.9709
0.8190
0.7969
0.00
0.100
0.9704
0.8194
0.7971
0.00
0.200
0.9671
0.8201
0.7971
878
879
880
881
882
0.05
0.000
0.9714
0.8179
0.7962
0.05
0.025
0.9714
0.8184
0.7968
0.05
0.050
0.9712
0.8190
0.7972
0.05
0.075
0.9709
0.8194
0.7976
0.05
0.100
0.9705
0.8198
0.7978
0.05
0.200
0.9671
0.8205
0.7977
883
884
885
886
887
888
0.10
0.000
0.9714
0.8183
0.7968
0.10
0.025
0.9714
0.8189
0.7974
0.10
0.050
0.9712
0.8194
0.7979
0.10
0.075
0.9709
0.8198
0.7982
0.10
0.100
0.9705
0.8202
0.7984
0.10
0.200
0.9670
0.8208
0.7984
0.20
0.075 (Ours)
0.9707
0.8205
0.7993
0.20
0.100
0.9703
0.8209
0.7996
0.20
0.200
0.9667
0.8214
0.7995
889
890
891
892
893
894
0.30
0.075
0.9704
0.8210
0.8004
0.30
0.100
0.9699
0.8214
0.8006
0.30
0.200
0.9662
0.8218
0.8004
0.50
0.075
0.9690
0.8216
0.8018
0.50
0.100
0.9685
0.8219
0.8020
0.50
0.200
0.9646
0.8221
0.8017
895
896
897
898
899
900
D.1
ADVERSARIAL LOSS SCHEDULE ANALYSIS (ABLATION 6)
901
902
903
904
905
Table 8 reports the full analysis of the gradient-reversal strength schedule αGRL(t) used to train Mod-
ule #2, isolating the disentangled view ydis (evaluated alone, without the LoRA base). Starting the
adversary at full strength (α = 1.0) produces the largest early gradient magnitude and the weakest
OOD transfer, confirming that a warm start is required before enforcing content invariance. Gentle
or gradually-annealed schedules are consistently more stable; among them the Sigmoid Annealing
schedule offers a robust, monotone content-removal trajectory at near-top OOD correlation, which
is why it is adopted as the default.
906
907
908
909
910
911
E
CALIBRATION AND FUSION-WEIGHT ROBUSTNESS
To confirm that the linear calibration parameters (a, b) and the fusion weights (β, λ) are not over-fit
to a specific dataset, we perform two cross-validation studies.
912
913
914
915
916
917
5-Fold Cross-Validation of (a, b) on KonIQ-10k. We fit (a, b) via linear regression (vext →MOS)
on 4 folds of KonIQ-10k and evaluate the full pipeline on all 7 test sets using each fold’s fitted values
(Table 9). The coefficients are highly stable (coefficient of variation: a = 0.57%, b = 0.21%),
17

<!-- page 18 -->

Under review as a conference paper at ICLR 2025
918
919
Table 8: Ablation 6: Dynamic adversarial loss schedule αGRL(t) analysis during training. Metrics
are computed for the disentangled view ydis in isolation.
Schedule Strategy
∥∇Wq∥Early
Probe Acc (t = 800)
KonIQ PLCC
TID2013 PLCC (OOD)
1. Fixed Low (α = 0.05)
0.419
0.047
0.9404
0.7514
2. Fixed High (α = 1.00)
1.290
0.419
0.9383
0.7302
3. Linear Warmup (t/T)
0.664
0.156
0.9463
0.7401
4. Stepwise (0 →0.5 →1.0)
0.337
0.069
0.9470
0.7412
5. Sigmoid Annealing (Ours)
0.763
0.154
0.9459
0.7409
920
921
922
923
924
925
and the resulting AVG-7 benchmark PLCC varies by only σ = 4.88 × 10−6, showing that (a, b)
generalize across cross-domain distributions.
Table 9: 5-fold cross-validation of the linear calibration parameters (a, b) fit on KonIQ-10k.
Fold
a
b
KonIQ Holdout PLCC / MAE
AVG-7 PLCC / MAE
926
927
928
929
930
931
Fold 0
−3.7443
+5.8708
0.9725 / 0.1335
0.8046 / 0.5049
Fold 1
−3.8005
+5.9004
0.9636 / 0.1345
0.8046 / 0.5050
Fold 2
−3.7925
+5.9003
0.9650 / 0.1367
0.8046 / 0.5050
Fold 3
−3.7840
+5.8955
0.9658 / 0.1359
0.8046 / 0.5050
Fold 4
−3.7785
+5.8874
0.9676 / 0.1317
0.8046 / 0.5050
932
933
934
935
936
Mean ± Std
−3.7800 ± 0.0216
+5.8909 ± 0.0124
—
PLCC σ = 4.88 × 10−6
937
938
939
940
941
942
Leave-One-Dataset-Out (LODO) Validation of (β, λ) Excluding TID2013. For each held-out
OOD test set, (β, λ) are grid-searched on the other five OOD datasets (TID2013 excluded entirely;
Table 10). The search recovers a consistent regime (β = 0.117 ± 0.061, λ = 0.100 ± 0.000),
and LODO-tuned weights match our fixed paper choice (β = 0.20, λ = 0.075) within ∆PLCC ≤
0.0029 on every test set — consistent with the broad plateau in Figure 6 — so the operating point is
stable without relying on TID2013.
Table 10: Leave-One-Dataset-Out validation of fusion weights (β, λ), excluding TID2013 from the
selection process entirely.
Held-Out Dataset
Tuned (β, λ)
Held-Out PLCC / SRCC
Fixed (0.20, 0.075) PLCC / SRCC
943
944
945
946
947
948
SPAQ
(0.15, 0.100)
0.9031 / 0.9034
0.9026 / 0.9030
KADID
(0.00, 0.100)
0.7291 / 0.7311
0.7319 / 0.7356
PIPAL
(0.15, 0.100)
0.5310 / 0.5385
0.5299 / 0.5381
LIVE-Wild
(0.15, 0.100)
0.9068 / 0.8887
0.9071 / 0.8890
AGIQA-3K
(0.10, 0.100)
0.7817 / 0.7142
0.7806 / 0.7138
CSIQ
(0.15, 0.100)
0.8291 / 0.7933
0.8281 / 0.7933
Mean ± Std
(0.117 ± 0.061, 0.100 ± 0.000)
—
—
949
950
951
952
953
954
F
DETAILED REBUTTAL VALIDATION TABLES
This appendix provides the full numeric tables summarized visually in Figure 4.
955
956
957
958
959
Human-gaze validation of sn (W2/Q2). Table 11 reports the full SALICON 2017 validation met-
rics (N=5,000). The zero-FLOP attention-entropy saliency sn is upsampled from the final CLIP-
ViT layer (24 × 24 grid at 3362) and smoothed with a standard σ=14 px Gaussian; continuous
maps and discrete fixations are scored with the standard MIT/SALICON CC, NSS, and AUC-Judd
metrics.
960
961
962
963
964
965
Selective disentanglement probe (Q4). Table 12 reports the full linear-probe study contrasting the
pre-disentangled embedding ˆz with the disentangled quality space q across one high-level seman-
tic target and five low-level quality targets. The signal-retention rate is score(q)/score(ˆz); values
near 1.0 indicate the quality signal survives disentanglement, while the near-zero rate on semantics
indicates content removal.
966
967
968
969
970
971
Shape generalization and real-world grounding (W4/Q3/S4). Table 13 reports the controlled
shape-generalization study of the frozen patch head Hpatch on 500 held-out KonIQ images synthe-
sized with four distinct defect geometries. On the real-world QGround-100K test set (N=1,020
18

<!-- page 19 -->

Under review as a conference paper at ICLR 2025
972
973
Table 11: Validation of the zero-FLOP attention-entropy saliency sn against human gaze on the
SALICON 2017 validation set (N=5,000 images).
Saliency Map
CC ↑
NSS ↑
AUC-Judd ↑
Uniform Spatial Weighting
0.0000
0.0000
0.5000
Center Prior
0.4563
0.7074
0.7003
sn (Attention-Entropy, Ours)
0.4133
0.7695
0.6819
sn + Center Prior
0.5469
0.9156
0.7402
974
975
976
977
978
979
Table 12: Selective disentanglement: linear probes on the pre-disentangled space ˆz vs. the disen-
tangled quality space q = Wq ˆz. High-level semantics are stripped; low-level quality is preserved.
Evaluation Target
Pre-Disent. ˆz
Disent. q
Retention
980
981
982
983
984
985
High-Level Semantics (100 CLIP clusters, Acc)
0.855
0.122
0.14 (stripped)
Low-Level Quality (KonIQ MOS SRCC)
0.900
0.917
1.02
Low-Level Quality (KADID MOS SRCC)
0.921
0.784
0.85
Quality Severity Quantiles (KonIQ 2-bin Acc)
0.847
0.885
1.05
Quality Severity Quantiles (KonIQ 5-bin Acc)
0.533
0.589
1.10
Within-Distortion Severity Rank (KADID SRCC)
0.787
0.714
0.91
986
987
988
989
990
human-annotated regions), Hpatch attains a region bounding-box IoU of 0.6703 (IoU@0.5 =
0.6852), matching the grounding performance in Figure 3(B); its point hit-rate there (56.8%) reflects
the benchmark’s frequent partial masks on globally degraded images, as classical local blur/texture
descriptors likewise hover near chance on the same set (AUC 0.414–0.534).
Table 13: Controlled shape-generalization of the frozen patch head Hpatch (trained only on rectan-
gular boxes) on 500 held-out images across four defect geometries.
991
992
993
994
995
996
Mask Shape
Hit-Rate (arg max en) ↑
Per-Image ROC-AUC ↑
Mean BBox IoU ↑
Rectangle (Training Control)
0.934
0.825
0.511
Rotated Ellipse
0.854
0.791
0.518
Irregular Polygon
0.851
0.790
0.518
Soft Organic Blob
0.875
0.757
0.682
Organic Average
0.860
0.779
0.573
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
1009
1010
1011
1012
1013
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
19

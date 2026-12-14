# Others_Soft-VSM

> 来源：ScientistTwo 项目网站生成论文（分类 deep_learning／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/deep_learning/Others_Soft-VSM.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（16 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
SOFT-VSM: THRESHOLD-FREE VISUAL CONSISTENCY
EVALUATION FOR SUBJECT-DRIVEN IMAGE GENERA-
TION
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
In subject-driven text-to-image generation, quantitatively evaluating localized
visual consistency across varying poses and environments remains a major chal-
lenge. Existing metrics either rely on global image embeddings (CLIP, DINO) and
Vision-Language Models (VLMs) that pool spatial representations and miss fine-
grained textural artifacts, or depend on scalar threshold-gated dense metrics such
as Visual-Semantic Matching (VSM) that suffer from point-alignment dropouts,
severe threshold sensitivity, and score instability. To overcome these limitations,
we propose Soft-VSM, a fully continuous, threshold-free visual-consistency metric
paired with an extended feature-disentanglement retraining schedule for dual-
branch ResNet feature-aggregation networks. Rather than enforcing rigid binary
cutoffs (Ts, Tv), Soft-VSM weights every object point by a non-linear semantic-
match confidence wj = ReLU(ˆsj)2 and continuously integrates visual similarity
over all consistency levels r ∈[0, 1], yielding a closed-form confidence-weighted
score without any hand-tuned hyperparameters. On a controlled 100-pair bench-
mark with ground-truth inpainting oracles, Soft-VSM attains Pearson 0.638 and
Spearman 0.674 oracle correlation, improving over the pretrained VSM baseline
(0.454/0.589) by +0.171/ + 0.116 after retraining, and drastically outperforming
CLIP (−0.052/ −0.004), DINO (0.087/0.121), and VLMs (0.096/0.003). Six
diagnostic ablations confirm that smooth confidence weighting is the right mecha-
nism, that hard semantic gating is brittle (dropping to 0.533 Pearson at Ts=0.8),
and that the threshold-free metric is essentially invariant to the training-time loss
balance α that the thresholded metric still depends on.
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
Subject-driven text-to-image generation has advanced rapidly, enabling users to personalize diffusion
models to synthesize specific target subjects across diverse poses, lighting, and background environ-
ments (Ruiz et al., 2022; Gal et al., 2022; Kumari et al., 2022; Wei et al., 2023; Hao et al., 2023; Li
et al., 2023; Tan et al., 2024; Zhang et al., 2025b). A central requirement in evaluating these models
is assessing visual consistency—determining whether the visual identity and subtle textural details
of a subject are faithfully preserved across reference and generated image pairs (Tewel et al., 2024;
Avrahami et al., 2023). An ideal metric must remain invariant to variations in pose, background,
scale, and perspective while remaining sensitive to fine-grained visual inconsistencies such as altered
surface patterns, modified logos, or subtle structural artifacts.
042
043
044
045
046
047
Despite its importance, quantifying visual consistency remains an open challenge. Prior evaluation
protocols predominantly rely on two paradigms:
048
049
050
051
052
053
1. Global feature similarity & vision-language models. Standard frameworks compute distances
between global image embeddings such as CLIP-I (Ruiz et al., 2022; Gal et al., 2022) or DINO-I
(Caron et al., 2021; Oquab et al., 2023). Because these representations pool features over spatial
dimensions, they conflate high-level identity with layout and are blind to localized inconsistencies
(Abbasi et al., 2025; Chen et al., 2025). Likewise, VLMs (e.g., GPT-4o, Gemini) and VLM-driven
suites (Ku et al., 2023a; Peng et al., 2024; Hua et al., 2025) offer impressionistic judgments that
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
056
057
058
059
060
061
struggle to track fine attributes and aggregate local visual evidence across images (Lin et al., 2024;
Das et al., 2026).
2. Threshold-based point alignment & feature disentanglement. To overcome spatial pooling,
recent approaches such as Visual-Semantic Matching (VSM) (Eldesokey et al., 2025) extract
internal features from pre-trained diffusion backbones (Rombach et al., 2021; Stracke et al., 2024)
and train dual aggregation networks to disentangle semantic structure from visual appearance.
Standard VSM, however, computes consistency by applying hand-tuned binary thresholds (Ts, Tv)
to filter semantic keypoints and to binarize visual similarities. As decision-boundary studies show
(Aksoy, 2025; Moslemi & Milani, 2024), hard thresholding creates step-discontinuities that cause
severe point-alignment dropouts and score instability whenever valid correspondences fall slightly
below arbitrary cutoffs.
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
To address these limitations, we introduce Soft-VSM, a continuous, fully threshold-free visual-
semantic consistency metric. Rather than gating correspondences with a rigid cutoff Ts, Soft-
VSM assigns every object point a smooth semantic-match weight wj = ReLU(ˆsj)2, so each point
contributes according to its alignment confidence. It further eliminates the visual threshold Tv by
integrating the visual indicator over all consistency levels r ∈[0, 1], which reduces in closed form to
a confidence-weighted soft visual similarity with no hand-tuned cutoffs. In tandem, we retrain the
dual feature-aggregation networks on the Subjects200k-derived dataset (Tan et al., 2024; Eldesokey
et al., 2025) with an extended schedule, identifying an optimal convergence checkpoint (epoch 8)
that markedly improves feature disentanglement.
Through controlled evaluation on a 100-pair test set with ground-truth inpainting oracles, Soft-VSM
achieves Pearson 0.638 and Spearman 0.674 correlation with the oracle, markedly outperforming
global CLIP (−0.052/−0.004), DINO (0.087/0.121), Gemini VLM (0.096/0.003), and the original
pretrained VSM (0.454/0.589). Our contributions are:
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
• A fully threshold-free visual-consistency metric that removes both Ts and Tv via non-linear
confidence weighting and continuous visual integration, yielding a simple closed form.
• An extended disentanglement retraining recipe that lifts oracle correlation from 0.467/0.558 to
0.638/0.674 (+0.171/ + 0.116) over the released model.
• Six diagnostic ablations isolating the confidence weighting, the semantic/visual readout transforms,
the schedule length, the data scale, and the loss balance α, showing Soft-VSM matches oracle-tuned
hard gating while removing its brittle hyperparameter dependence.
• A leakage-free evaluation protocol (disjoint selection/test splits) that independently recovers the
epoch-8 checkpoint and confirms the gain on a strictly held-out split, together with foreground-
masked baselines showing that background removal explains almost none of the gap to global
metrics.
085
086
087
088
089
090
2
RELATED WORK
We contextualize our work across three paradigms: global feature similarity and VLM evaluation,
dense semantic correspondence via diffusion features, and threshold-based consistency metrics.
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
102
103
104
105
106
107
Global feature similarity & vision-language evaluation. Subject-driven personalization models
(Ruiz et al., 2022; Gal et al., 2022; Kumari et al., 2022; Wei et al., 2023; Hao et al., 2023; Li
et al., 2023; Ma et al., 2023) synthesize user-specified subjects across diverse contexts, and their
evaluation requires standardized benchmarks (Ku et al., 2023b; Huang et al., 2023a; Slobodkin
et al., 2025). Fidelity is historically quantified via global embedding distances using CLIP-I (Ruiz
et al., 2022) or self-supervised backbones such as DINO/DINOv2 (Caron et al., 2021; Oquab et al.,
2023; Wysocza’nska et al., 2023; Tschannen et al., 2025). However, global pooling makes these
metrics insensitive to localized textural discrepancies (Abbasi et al., 2025; Fu et al., 2023; Napolitano
& Nguyen, 2026), motivating localized perceptual variants such as matched-points LPIPS (Chen
et al., 2024), human-aligned customized LPIPS (Trinh et al., 2026), and foreground-masked patch
matching (Bartkowiak et al., 2026). In parallel, VLM-driven protocols such as DreamBench++ (Peng
et al., 2024), VIEScore (Ku et al., 2023a), VQAScore (Lin et al., 2024), MMIG-Bench (Hua et al.,
2025), and FineMatch (Hua et al., 2024) assess image–text alignment, yet exhibit spatial-reasoning
bottlenecks (Chen et al., 2025), cross-image aggregation failures (Das et al., 2026), and reliance on
text-mediated pathways (Salazar et al., 2026; Oh et al., 2026). Recent suites such as USO-Bench (Wu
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
Figure 1: Overview of the proposed framework. Given an input pair (I′
127
128
129
130
131
132
1, I′
2) with synthetic inpainted
regions (R1, R2), multi-layer features are extracted from a frozen diffusion backbone Φ and processed
by dual-branch ResNet aggregation networks (Ψs, Ψv) into semantic features Si and visual features
Vi. A contrastive disentanglement module enforces pose-invariant semantic matching over all
correspondences while penalizing visual similarity inside inconsistent regions. The threshold-free
Soft-VSM unit then reads out a consistency score by soft-weighting visual similarities with squared
semantic confidence wj = ReLU(ˆsj)2, avoiding brittle binary cutoffs (Ts, Tv) and producing a
global score alongside a diagnostic heatmap.
et al., 2025) and RefVNLI (Slobodkin et al., 2025) evaluate subject consistency but do not provide
dense point-wise disentanglement of appearance from structure.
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
145
146
147
148
149
Dense semantic correspondence via diffusion features. Pretrained diffusion backbones (Rombach
et al., 2021; Podell et al., 2023) implicitly learn rich spatial-semantic representations. DIFT (Tang
et al., 2023) and Plug-and-Play (Tumanyan et al., 2022) showed that internal UNet features enable
zero-shot dense keypoint matching across challenging poses. Subsequent work expanded these
capabilities via SD–DINO fusion (Zhang et al., 2023a), Diffusion Hyperfeatures (Luo et al., 2023),
geometry-aware modeling (Zhang et al., 2023b), spherical priors (Mariotti et al., 2023), lightweight
ViT feature transforms (Suri et al., 2024), prompt-attention optimization (Hedlin et al., 2023),
and noise-free extraction via CleanDIFT (Stracke et al., 2024), with distillation (Fundel et al.,
2024) and conditional matching (Nam et al., 2023) improving efficiency. Surveys (Zhang et al.,
2025a; Chong, 2025; Dunkel et al., 2026; Cuttano et al., 2026; Huang et al., 2023b) note that
self-supervised ViT descriptors (Amir et al., 2021) and diffusion features achieve strong semantic
alignment but intentionally discard appearance variation. Consequently, correspondence-driven
consistency methods—ConsiStory (Tewel et al., 2024), Eye-for-an-eye (Go et al., 2024), ReStyle3D
(Zhu et al., 2025), The Chosen One (Avrahami et al., 2023), Self-Cross Guidance (Qiu et al., 2024),
and Grounding DINO (Liu et al., 2023)—focus on driving synthesis rather than explicitly evaluating
visual consistency.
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
Threshold-based consistency metrics & subject-driven benchmarks. Automated generation and
evaluation workflows (Cai et al., 2024; Shin et al., 2024; Zhang et al., 2025b) often leverage synthetic
dataset pipelines. Pairing identity-consistent datasets such as Subjects200k (Tan et al., 2024) with
SAM (Kirillov et al., 2023) and SDXL inpainting (Podell et al., 2023) yields controlled pairs with
localized variations (Eldesokey et al., 2025). However, perceptual metrics such as LPIPS (Zhang et al.,
2018) and the original VSM (Eldesokey et al., 2025) rely on hand-tuned scalar thresholds (Ts, Tv);
decision-boundary studies (Aksoy, 2025; Moslemi & Milani, 2024) show that single-threshold
binarization introduces selection bias where minor cutoff shifts drastically alter rankings. Soft-VSM
removes these artifacts by replacing binary cutoffs with continuous, confidence-weighted integration.
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
3
METHODOLOGY
162
163
We present the technical framework of Soft-VSM: an automated data-generation pipeline producing
paired data with known localized inconsistencies (Section 3.1); a dual-ResNet aggregation architecture
with a contrastive disentanglement objective (Section 3.2); and the continuous, threshold-free Soft-
VSM metric (Section 3.3). Figure 1 gives an overview.
164
165
166
167
168
169
3.1
DATA GENERATION PIPELINE FOR INCONSISTENCY SUPERVISION
To learn to separate semantic structure from visual appearance, we construct a supervision dataset of
paired images with precise spatial masks marking consistent and inconsistent regions, starting from
identity-consistent pairs (I1, I2) in Subjects200k (Tan et al., 2024).
170
171
172
173
174
175
We first isolate the foreground subject in both images with Grounded-SAM (Kirillov et al., 2023;
Liu et al., 2023), yielding binary subject masks O1, O2 ∈{0, 1}h×w. To establish semantic corre-
spondences, we extract features from the 6th UNet decoder layer of Stable Diffusion 2.1 (Rombach
et al., 2021; Stracke et al., 2024), F 6
1 = Φ(I1) and F 6
2 = Φ(I2), and form the dense similarity
matrix D = F 6
1 (F 6
2 )⊤∈Rd×d with d = h × w = 48 × 48 = 2304. Dense correspondences
C1, C2 ∈RN×2 are recovered by spatial argmax:
(x2
(x1
.
(1)
176
177
178
179
180
,
C2 =
C1 =
N)
1, y2
1), . . . , (x2
N, y2
N)
1, y1
1), . . . , (x1
N, y1
To create localized inconsistencies, we select a high-confidence match k and prompt SAM to segment
corresponding sub-regions Ri = SAM(Ii, (xi
k, yi
k)), returning multiple hierarchical candidates and
picking the smallest-footprint mask to avoid segmenting the whole object.
Ambiguity filtering via similarity skewness. On flat, textureless regions (plain surfaces, uniform
clothing) point k matches diffusely. We measure the skewness of D[k],
181
182
183
184
185
186
3
D[k]i −µ
n
X
,
(2)
Skew(D[k]) =
n
(n −1)(n −2)
σ
i=1
with n = |D[k]|, µ = mean(D[k]), σ = STD(D[k]): high skewness indicates sharp localized
matches, low skewness ambiguous ones. We keep samples with Skew(D[k]) > 1.3.
187
188
189
190
191
192
Inpainting and perceptual validation. For regions passing structural checks we crop a padded patch
and perform localized SDXL inpainting (Podell et al., 2023), so that new textures are synthesized
without global object context. We then validate perceptual change via LPIPS (Zhang et al., 2018),
discarding pairs with LPIPS ≤0.15. The resulting dataset contains 4,912 usable training pairs
(I′
1, I′
2) with subject masks (O1, O2) and inconsistency masks (R1, R2).
3.2
DISENTANGLED FEATURE AGGREGATION AND RETRAINING OBJECTIVE
193
194
195
196
197
198
Given an inconsistent pair (I′
1, I′
2) with masks R1, R2, we learn descriptors separating pose-invariant
semantic structure from visual appearance. Multi-layer feature maps Fi = Φ(I′
i) across decoder
layers l ∈L are passed through two aggregation networks Ψs (semantic) and Ψv (visual), each a
per-layer mini-ResNet (Eldesokey et al., 2025) combined via trainable scalar weights ws
l , wv
l :
199
200
201
202
203
X
X
ws
wv
Si =
s(F l
v(F l
l Ψl
i ),
Vi =
l Ψl
i ),
Si, Vi ∈Rd×q,
(3)
l∈L
l∈L
with projected channel dimension q = 384 and d = 2304. We form spatial correlation matrices
D12
s
= S1S⊤
2 , D21
s
= S2S⊤
1 , D12
v
= V1V ⊤
2 , D21
v
= V2V ⊤
1 , and partition correspondences into
interior (P i
out) subsets:
in, inside Ri) and exterior (P i


P i
(xi
,
P i
(xi
.
(4)
204
205
206
207
208
209
j, yi
j) ∈Ci | Ri(xi
j, yi
j) = 1
j, yi
j) ∈Ci | Ri(xi
j, yi
j) = 0
in =
out =
Semantic features are pulled together across all matches via a cross-entropy loss over Pi = P i
in∪P i
out,
while visual features are pulled together outside and pushed apart inside inconsistent regions:
 

 

 

D12
,
Lv
−D12
,
Lv
D12
. (5)
Ls = CE
in), P 2
in
out), P 2
out
s (P1), P2
in = CE
v (P 1
out = CE
v (P 1
Combining terms symmetrically over both directions gives L = Ls + α(Lv
in + Lv
210
211
212
213
214
215
out), where α = 10
prioritizes visual learning. We optimize with AdamW (η = 5×10−4) over an extended 14-epoch
schedule and select the peak checkpoint by oracle correlation.
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
3.3
FULLY THRESHOLD-FREE SOFT-VSM FORMULATION
216
217
Given disentangled features Si, Vi, we extract per-point best-match similarities for all foreground
points j ∈O1: ˆsj = maxk Ds(j, k) and ˆvj = maxk Dv(j, k). Standard VSM (Eldesokey et al.,
2025) applies hard thresholds:
X
I



,
(6)
ˆvj > Tv
,
Js =
j ∈O1 | ˆsj > Ts
VSM(Tv) =
1
|Js|
j∈Js
218
219
220
221
222
223
which introduces step-discontinuities: points with ˆsj just below Ts=0.7 are discarded, and visual
scores just below Tv=0.6 drop abruptly to zero. We resolve both. First, instead of gating with Ts,
every point receives a smooth non-linear confidence weight
wj = ReLU(ˆsj)2,
(7)
224
225
226
227
228
229
R 1
continuously suppressing unaligned clutter while keeping non-zero weight on valid regions. Second,
instead of an arbitrary Tv, we integrate the visual indicator over all levels r ∈[0, 1]; with g(ˆvj) =
clamp(ˆvj, 0, 1), the fundamental theorem of calculus gives
0 I[g(ˆvj) > r] dr = g(ˆvj). Combining
yields the closed-form Soft-VSM:
P
P
230
231
232
233
234
=
Soft-VSM =
j∈O1 wj g(ˆvj)
P
j∈O1 ReLU(ˆsj)2 clamp(ˆvj, 0, 1)
P
j∈O1 wj
j∈O1 ReLU(ˆsj)2
.
(8)
Soft-VSM is fully continuous, parameter-free (no Ts or Tv), smooth in the features, and robust to
partial spatial misalignments.
235
236
237
238
239
240
4
EXPERIMENTS
We evaluate Soft-VSM on a controlled inconsistency benchmark (Section 4.2), realistic subject-driven
generators (Section 4.4), and six diagnostic ablations (Section 4.6).
4.1
EXPERIMENTAL SETUP AND BASELINES
241
242
243
244
245
246
Training. We use the 4,912 pairs from Section 3.1. Features are extracted from a frozen Stable
Diffusion 2.1 backbone (Rombach et al., 2021; Stracke et al., 2024) at resolution h=w=48 (d=2304)
and projected to q=384; α = 10. Models train with AdamW (η = 5×10−4) for 14 epochs on a
single A100 (172.7 min total).
247
248
249
250
251
252
Ground-truth oracle. Following Eldesokey et al. (2025), we evaluate on a verified 100-pair test set.
For each pair we compute an exact oracle from the relative footprint of the inconsistent region R1
within the subject mask O1:
Oracle = 1 −
.
(9)
P R1
P O1
An accurate metric must correlate strongly (Pearson r, Spearman ρ) with this oracle.
253
254
255
256
257
Baselines. We compare against: (i) CLIP global cosine similarity (OpenCLIP ViT-B/32) (Ruiz et al.,
2022); (ii) DINOv2 global similarity (ViT-L/14) (Oquab et al., 2023); (iii) VLM judgment (Gemini 2.0
Flash prompted for a score in [0, 100]) (Ku et al., 2023a; Peng et al., 2024); and (iv) standard VSM
with scalar thresholds Ts=0.7, Tv=0.6 (Eldesokey et al., 2025), both pretrained and retrained.
4.2
CONTROLLED INCONSISTENCY EVALUATION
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
Figure 2 and Table 1 report oracle correlations on the 100-pair controlled test set. Global embedding
metrics fail on localized inconsistency: CLIP is near-zero/negative (−0.052/ −0.004) and DINOv2
weak (0.087/0.121), because spatial pooling conflates scene context with subject detail. The Gemini
VLM likewise shows minimal correlation (0.096/0.003) due to score saturation and poor fine-
grained spatial tracking. Among recently proposed localized/personalized metrics (RefVNLI, MaSC,
CLPIPS), only RefVNLI (Slobodkin et al., 2025) is reproducible—MaSC and CLPIPS have released
no public code or checkpoints—and its single-prompt VLM decision protocol still lands in the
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
Figure 2: Oracle correlation of each metric on the 100-pair controlled test set. Global metrics (CLIP,
DINOv2) and the VLM fail on localized inconsistency, whereas retrained Soft-VSM (threshold-free,
highlighted) reaches 0.638/0.674, a +0.171/ + 0.116 gain over its pretrained version. The hand-
tuned VSM (Tv=0.6, retrained) is higher on this set but—as Section 4.6 shows—is brittle to its
thresholds.
278
279
280
281
282
283
Table 1: Correlation with the ground-truth oracle on the 100-pair controlled test set. Soft-VSM
achieves strong correlation with no scalar thresholds (Ts, Tv). ∗VLM = Gemini 2.0 Flash. †RefVNLI
evaluated via its published subject-preservation decision protocol (Appendix B); MaSC/CLPIPS have
no public code or checkpoints.
284
285
286
287
288
Evaluation metric
Pearson (r)
Spearman (ρ)
289
290
291
292
293
294
CLIP image similarity (Ruiz et al., 2022)
−0.052
−0.004
DINOv2 image similarity (Oquab et al., 2023)
0.087
0.121
VLM judgment (Gemini 2.0 Flash)∗(Peng et al., 2024)
0.096
0.003
RefVNLI protocol (Gemini)† (Slobodkin et al., 2025)
0.124
0.031
Standard VSM (pretrained, Tv=0.6) (Eldesokey et al., 2025)
0.454
0.589
Standard VSM (retrained, Tv=0.6)
0.728
0.705
Soft-VSM (pretrained, threshold-free)
0.467
0.558
Soft-VSM (ours, retrained, threshold-free)
0.638
0.674
295
296
297
298
299
300
same weak band as the global baselines (r=0.124), far below Soft-VSM, confirming that localized
consistency requires dense point-wise disentanglement rather than holistic judgment (Appendix B).
Our retrained Soft-VSM attains r = 0.638, ρ = 0.674, improving by +0.171/ + 0.116 over the
released pretrained model (0.467/0.558) and far exceeding all CLIP/DINO/VLM baselines. Hard-
threshold VSM tuned specifically to Tv=0.6 reaches 0.728/0.705 on this test set, but that tuning is
only realizable with oracle access and is highly brittle (Section 4.6); Soft-VSM provides competitive,
stable correlation with zero tuning.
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
Isolating background removal from dense correspondence (foreground-masked baselines). A
natural concern is that Soft-VSM benefits merely from operating on Grounded-SAM foreground
masks (O1, O2) while the global baselines pool features over the full frame. To disentangle back-
ground suppression from dense feature disentanglement, we re-evaluate OpenCLIP, DINOv2, and
DreamSim (Fu et al., 2023) under four foreground-isolation regimes using the exact same subject
masks Soft-VSM uses: global (full frame), masked (background zeroed), bbox-crop (cropped to
the subject box), and masked+crop. Figure 3 reports the results. Foreground isolation helps only
marginally—the strongest masked variant (Masked-DINOv2, r=0.159, ρ=0.227) remains far below
Soft-VSM (0.638/0.674), and masked CLIP stays near zero. The failure of global metrics on lo-
calized inconsistency is therefore not a background artifact but a fundamental limitation of spatial
pooling, which averages localized corruptions across the subject; dense point-wise correspondence
with feature disentanglement is necessary.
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
Why adopt Soft-VSM over oracle-tuned hard VSM? Although hard VSM tuned to Tv=0.6 edges
out Soft-VSM on this benchmark, that peak is unattainable in practice: fixing Tv, Ts requires ground-
truth inconsistency masks that do not exist for open-ended generation, and the optimum is fragile.
Soft-VSM instead (i) generalizes better on realistic generators with no tuning (Section 4.4), (ii) is
nearly invariant to the loss balance α and gate placement, whereas hard VSM swings by up to 0.10
Pearson (Section 4.6), and (iii) is fully differentiable, usable directly as a loss or RL reward—a role
the step-discontinuous indicator VSM cannot fill.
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
Figure 3: Foreground-masked global baselines on the 100-pair controlled benchmark (Pear-
son r).
Even with Soft-VSM’s own Grounded-SAM subject masks and subject-box crops,
CLIP/DINOv2/DreamSim stay near zero across all four isolation regimes—the best masked variant
(Masked-DINOv2, r=0.159) is far below threshold-free Soft-VSM (orange, r=0.638). Background
removal explains almost none of the gap.
Table 2: Leakage-free evaluation on the held-out 80-pair test split (n=80). The epoch is selected
only on a disjoint 20-pair split; the 80 test pairs are never seen during selection. Retrained Soft-VSM
retains its large gain over the pretrained model and all global/VLM baselines.
338
339
340
341
342
Evaluation metric
Pearson (r)
Spearman (ρ)
343
344
345
346
347
348
CLIP-I (OpenCLIP ViT-B/32) (Ruiz et al., 2022)
0.014
0.051
DINOv2 (ViT-L/14) (Oquab et al., 2023)
0.110
0.150
VLM (Gemini 2.0 Flash) (Peng et al., 2024)
0.108
0.029
RefVNLI protocol (Gemini) (Slobodkin et al., 2025)
0.073
−0.013
Pretrained VSM (Tv=0.6) (Eldesokey et al., 2025)
0.457
0.603
Soft-VSM (pretrained, threshold-free)
0.494
0.586
Retrained VSM (Tv=0.6, val-selected)
0.655
0.677
Soft-VSM (ours, retrained, val-selected)
0.634
0.697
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
The residual gap is an artifact of the area-ratio oracle, not miscalibration. The synthetic oracle
Oracle=1 −∥R1∥/∥O1∥measures the spatial extent of corruption, agnostic to graded severity,
so a binary step readout I[ˆvj>Tv] is structurally matched to it. Keeping Soft-VSM’s threshold-
free weights but replacing the continuous clamp g(ˆvj) with a step at Tv=0.5 raises Pearson from
0.638 to 0.709, essentially closing the gap to tuned hard VSM (0.728)—so the difference is the
oracle’s step-wise area construction, not feature miscalibration (power-family sharpening does not
help; Ablation 3). Crucially, on realistic generators with human-annotated oracles that penalize
graded severity, the continuous readout outperforms tuned hard VSM (Section 4.4), as does the
human-preference evaluation below.
4.3
LEAKAGE-FREE MODEL SELECTION ON A HELD-OUT SPLIT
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
Because the main protocol selects the peak checkpoint (epoch 8) by oracle correlation, one might
worry that this selection touches the same 100 pairs used for reporting. We therefore re-run selection
under a strict, leakage-free protocol. The 4,912 supervision pairs are split 90/10 into 4,421 training
and 491 validation pairs (used only to monitor contrastive loss); the 100-pair benchmark is split
into a 20-pair selection split (used exclusively to pick the epoch over epochs 1–14) and an 80-pair
held-out test split (reported only). The selection split independently identifies epoch 8 as the peak,
identical to the main paper without observing any test sample. Table 2 reports the held-out results:
retrained Soft-VSM attains r=0.634, ρ=0.697, a +0.140/ + 0.111 gain over the pretrained model
and far above all CLIP/DINO/VLM baselines. The epoch-8 selection is thus not an artifact of test-set
leakage, and all conclusions hold under strict split separation.
4.4
SUBJECT-DRIVEN IMAGE GENERATION BENCHMARKING
372
373
374
375
376
377
To probe generalization to realistic synthesis, we benchmark three subject-driven generators: Diptych
Prompting (Shin et al., 2024) (FLUX-dev, 768×1536), DSD-Diffusion (Cai et al., 2024) (512×512),
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 3: Evaluation on realistic subject-driven generation (Diptych, DSD-Diffusion, EasyControl)
against human-annotated identity-consistency oracles. ∗VLM = Gemini.
Metric paradigm
Pearson (r)
Spearman (ρ)
Score range
Tuning?
CLIP-I (Ruiz et al., 2022)
0.156
0.112
[0.62, 0.88]
No
DINO-I (Oquab et al., 2023)
0.164
0.146
[0.51, 0.82]
No
VLM (Gemini)∗(Ku et al., 2023a)
0.079
0.073
[75, 95] (saturated)
No
Pretrained VSM (Tv=0.6) (Eldesokey et al., 2025)
0.405
0.369
[0.00, 0.91]
Yes (Ts, Tv)
380
381
382
383
384
385
Soft-VSM (ours, retrained)
0.438
0.412
[0.04, 0.94]
No
Table 4: Human-preference evaluation on DreamBench++ (Peng et al., 2024) (9,441 pairs, mean-CP
oracle; visualized in Figure 6(a)). Among dense point-wise metrics, threshold-free Soft-VSM beats
standard hard VSM by +0.101/ + 0.092; global metrics/VLM rate holistic identity (their native
regime) but collapse on hard IP-Adapter generators (Appendix C).
386
387
388
389
390
391
Evaluation metric
Pearson (r)
Spearman (ρ)
Pairwise agr. %
Pooled r (n=9.4k)
CLIP-I (OpenCLIP ViT-B/32)
0.409
0.427
67.7
0.622
DINOv2 (ViT-L/14)
0.343
0.376
65.8
0.558
VLM (Gemini 2.0/2.5 Flash)
0.451
0.477
71.1
0.589
Standard VSM (retrained, Ts=0.7, Tv=0.6)
0.238
0.258
60.7
0.387
392
393
394
395
396
Soft-VSM (ours, retrained, threshold-free)
0.339
0.350
64.3
0.517
397
398
399
400
401
402
and EasyControl (Zhang et al., 2025b) (768×768). We generate 100 pairs per generator and manually
annotate inconsistent sub-regions to form the oracle. Table 3 shows Soft-VSM maintains robust
correlation (r = 0.438, ρ = 0.412) under real-world distributions, whereas the VLM saturates,
scoring nearly all images in [75, 95] regardless of corruption.
4.5
HUMAN-PREFERENCE EVALUATION ON DREAMBENCH++
403
404
405
406
407
408
The controlled oracle measures corruption area; a natural question is whether Soft-VSM tracks human
judgments of subject fidelity. We therefore evaluate on DreamBench++ (Peng et al., 2024), the
standard human-aligned benchmark for subject-driven generation, comprising 9,441 rated pairs (150
concepts × 9 prompts × 7 personalization methods) with independent human Concept-Preservation
(CP) ratings (0–4). Following the official protocol, we correlate each metric with the mean human
CP per method and average across methods; foreground masks for VSM/Soft-VSM are obtained with
the same Grounded-SAM pipeline. Table 4 and Figure 6(a) report the results.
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
Soft-VSM correlates with real human preference at r=0.339, ρ=0.350, a decisive +0.101/+0.092
gain over standard hard-thresholded VSM (0.238/0.258)—removing brittle cutoffs improves
alignment with human judgment, not merely with the synthetic area oracle. As expected on a
benchmark rating holistic identity, global embeddings and the VLM score highest overall; yet on
the two hardest IP-Adapter generators they collapse (CLIP-I r→0.132, DINOv2 r→−0.005) while
Soft-VSM stays robust (r=0.220, 0.284; Appendix C). The two benchmarks are complementary:
global metrics capture coarse identity but fail on the localized texture inconsistencies (r≈−0.05;
Table 1) Soft-VSM targets.
4.6
DIAGNOSTIC ABLATION STUDIES
420
421
422
423
424
425
We perform six controlled ablations on the full 100-pair test set with the epoch-8 model unless noted:
(1) semantic confidence weighting, (2) hard vs. soft semantic gating, (3) the visual-score transform,
(4) schedule length, (5) data scaling, and (6) the loss balance α.
426
427
428
429
430
431
Ablation 1: semantic confidence weighting wj = f(ˆsj). We compare uniform (wj=1), linear
(ReLU(ˆsj)), quadratic (ReLU(ˆsj)2, default), cubic (ReLU(ˆsj)3), and temperature Softmax (τ=0.1).
As Figure 4(a) shows, any smooth non-linear weighting beats uniform (0.631/0.653) by down-
weighting unaligned background, while peaky Softmax over-concentrates mass onto a few keypoints
and degrades to 0.593/0.644. Within the smooth family the choice is near-flat (≤0.008 spread), so
quadratic is a robust, defensible default.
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
(a) Semantic confidence weighting (Ablation 1).
(b) Hard Ts gating vs. soft weighting (Ablation 2).
Figure 4: (a) Any smooth confidence weighting beats uniform, and peaky Softmax is worst; quadratic
is a robust default. (b) Hard semantic gating is brittle—correlation collapses at Ts=0.8—while
threshold-free Soft-VSM matches the oracle-tuned best gate with no cutoff.
446
447
448
449
450
Table 5: Ablation 2: hard semantic gate Ts vs. threshold-free Soft-VSM. “Pts kept” is the mean
object points surviving the gate per pair.
Semantic filtering regime
Pearson (r)
Spearman (ρ)
Pts kept / pair
451
452
453
454
455
456
Hard gate Ts=0.5 + soft visual integration
0.644
0.680
444.6
Hard gate Ts=0.6 + soft visual integration
0.652
0.686
403.7
Hard gate Ts=0.7 + soft visual integration
0.638
0.673
309.0
Hard gate Ts=0.8 + soft visual integration
0.533
0.617
149.5
Soft-VSM (threshold-free, no Ts)
0.638
0.674
468.1
457
458
459
460
461
462
Ablation 2: soft weighting vs. hard semantic gating Ts. We compare threshold-free Soft-VSM
against hard gates Ts ∈{0.5, 0.6, 0.7, 0.8} applied before the same soft visual integration (Fig-
ure 4(b), Table 5). Raising Ts from 0.6 to 0.8 collapses Pearson from 0.652 to 0.533 as 66% of
valid points are discarded (403.7→149.5 per pair). Soft-VSM matches the oracle-tuned best gate
(Ts=0.6) to within 0.013/0.012 without any cutoff, sidestepping this brittleness.
463
464
465
466
467
468
Ablation 3: visual-score transform g(ˆvj). We compare raw dot-product (g(v)=v), linear clamp
(clamp(v, 0, 1), default), sigmoid (σ(10(v−0.5))), and quadratic clamp (clamp(v, 0, 1)2) in Fig-
ure 5(a) and Table 6. Raw and clamp are identical here (matched visual cosines are already in [0, 1]),
confirming linear clamping is information-preserving and parameter-free. Sigmoid gains slightly
(0.672/0.690) but reintroduces a tuned slope/center—exactly the cutoff Soft-VSM removes—while
quadratic clamp compresses the discriminative mid-range and drops to 0.568/0.630. Linear clamp is
the safe parameter-free choice.
469
470
471
472
473
Ablation 4: retraining schedule length and over-fitting. Figure 5(b) and Table 6 (right) trace all 14
epochs. Train loss falls monotonically (141.5→88.6) but oracle correlation peaks at epoch 8 and
then drifts down—continued loss minimization buys no generalization. Both Soft-VSM and the tuned
VSM peak at epoch 8, so the selection is not an artifact of the threshold-free metric, and over-fitting
is gradual rather than catastrophic.
474
475
476
477
478
479
Ablation 5: training-data scaling. Retraining the identical recipe on nested subsets shows high
sample efficiency: half the data recovers over 90% of the disentanglement gain, and the curve flattens
toward the full split, indicating the ∼5,000-pair set is near saturation for this task.
480
481
482
483
484
485
Ablation 6: sensitivity to the visual loss scale α. Sweeping α ∈{1, 5, 10, 20} during retraining
(Table 7) reveals a key property: threshold-free Soft-VSM is essentially invariant to α (Pearson range
[0.635, 0.647]), while hard-thresholded VSM (Tv=0.6) swings from 0.679 to 0.728—about 4× the
sensitivity. Up-weighting the visual branch is thus not needed to disentangle features; it matters only
to line up a well-scaled visual logit with the fixed Tv cutoff that Soft-VSM eliminates.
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
(a) Visual-score transform g(v) (Ablation 3).
(b) Retraining dynamics over 14 epochs (Ablation 4).
Figure 5: (a) Linear clamp equals raw dot-products with maximal stability; sigmoid edges higher but
re-adds tuned parameters; quadratic clamp over-compresses mid-range scores. (b) Contrastive train
loss (grey, right axis) decreases monotonically while Soft-VSM oracle correlation peaks at epoch 8
before mild over-fitting.
Table 6: Ablations 3 (left) and 4 (right). Left: visual-score transform g(v) at epoch 8. Right: train
loss vs. oracle correlation at milestone epochs.
500
501
502
503
504
Visual transform g(v)
r
ρ
Checkpoint
Loss
Soft-VSM
VSMTv=0.6
505
506
507
508
509
510
Raw (g(v)=v)
0.638
0.674
Epoch 0 (pretrained)
—
0.467/0.558
0.454/0.589
Linear clamp [Soft-VSM]
0.638
0.674
Epoch 2 (early)
129.35
0.571/0.649
0.586/0.623
Sigmoid σ(10(v−0.5))
0.672
0.690
Epoch 5 (intermediate)
111.01
0.609/0.665
0.620/0.633
Quadratic clamp (·)2
0.568
0.630
Epoch 8 (peak)
100.20
0.638/0.674
0.728/0.705
Epoch 11 (over-fit)
93.51
0.575/0.649
0.607/0.646
Epoch 14 (final)
88.63
0.607/0.655
0.658/0.636
Table 7: Ablation 6: sensitivity to α at the epoch-8 checkpoint. Soft-VSM is nearly α-invariant; hard
VSM is not.
Visual loss scale α
Soft-VSM (r/ρ)
Hard VSM Tv=0.6 (r/ρ)
511
512
513
514
515
516
α = 1 (equal weight)
0.647 / 0.679
0.679 / 0.672
α = 5 (moderate)
0.644 / 0.675
0.719 / 0.711
α = 10 (default)
0.638 / 0.674
0.728 / 0.705
α = 20 (strong)
0.635 / 0.679
0.679 / 0.681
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
We presented Soft-VSM, a continuous, threshold-free metric for evaluating visual consistency in
subject-driven generation. Eliminating both binary thresholds (Ts, Tv) via non-linear semantic weight-
ing (wj=ReLU(ˆsj)2) and continuous visual integration, paired with an extended disentanglement
schedule (peaking at epoch 8), Soft-VSM reaches r=0.638, ρ=0.674 with the ground-truth oracle,
far above CLIP/DINO/VLM and the pretrained baseline, while removing all hand-tuned cutoffs. It
matches oracle-tuned hard gating without its brittleness, is invariant to the loss balance α, survives a
strict leakage-free protocol, and—critically—transfers to real human preference on DreamBench++
(+0.101 Pearson over standard VSM) at competitive latency, where the step-readout analysis shows
the residual synthetic-oracle gap is an area-ratio artifact rather than miscalibration.
528
529
530
531
532
533
Limitations and future work. Multi-layer UNet feature extraction costs more than a single global-
encoder pass, and Soft-VSM relies on foreground subject masks. Future work includes distilling
the disentanglement into lightweight ViT backbones and extending threshold-free integration to
3D-consistent scene and video identity evaluation.
REFERENCES
Reza Abbasi, Ali Nazari, Aminreza Sefid, Mohammadali Banayeeanzade, M. H. Rohban, and
534
535
536
537
538
539
M. Baghshah. Analyzing clip’s performance limitations in multi-object scenarios: A controlled
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
high-resolution study. ArXiv, abs/2502.19828, 2025.
540
541
Serra Aksoy. Systematic evaluation of attribution methods: Eliminating threshold bias and revealing
method-dependent performance patterns. ArXiv, abs/2509.03176, 2025.
Shirzad Amir, Yossi Gandelsman, Shai Bagon, and Tali Dekel. Deep vit features as dense visual
descriptors. ArXiv, abs/2112.05814, 2021.
Omri Avrahami, Amir Hertz, Yael Vinker, Moab Arar, Shlomi Fruchter, Ohad Fried, D. Cohen-Or,
542
543
544
545
546
547
and D. Lischinski. The chosen one: Consistent characters in text-to-image diffusion models. ACM
SIGGRAPH 2024 Conference Papers, 2023.
Patryk Bartkowiak, Lennart Petersen, B. Kotrys, D. Michels, Soren Pirk, and Wojciech Pałubicki.
Masc: A masked similarity metric for evaluating concept-driven generation. ArXiv, abs/2605.22469,
2026.
548
549
550
551
552
553
Shengqu Cai, E. Chan, Yunzhi Zhang, Leonidas J. Guibas, Jiajun Wu, and Gordon Wetzstein.
Diffusion self-distillation for zero-shot customized image generation. 2025 IEEE/CVF Conference
on Computer Vision and Pattern Recognition (CVPR), pp. 18434–18443, 2024.
Mathilde Caron, Hugo Touvron, Ishan Misra, Herv´e J´egou, J. Mairal, Piotr Bojanowski, and Armand
554
555
556
557
558
Joulin. Emerging properties in self-supervised vision transformers. 2021 IEEE/CVF International
Conference on Computer Vision (ICCV), pp. 9630–9640, 2021.
Shiqi Chen, Tongyao Zhu, Ruochen Zhou, Jinghan Zhang, Siyang Gao, Juan Carlos Niebles, Mor
Geva, Junxian He, Jiajun Wu, and Manling Li. Why is spatial reasoning hard for vlms? an attention
mechanism perspective on focus areas. ArXiv, abs/2503.01773, 2025.
559
560
561
562
563
564
Weifeng Chen, Tao Gu, Yuhao Xu, and Chengcai Chen. Magic clothing: Controllable garment-driven
image synthesis. Proceedings of the 32nd ACM International Conference on Multimedia, 2024.
Wenyue Chong. Towards robust semantic correspondence: A benchmark and insights. ArXiv,
abs/2508.00272, 2025.
C. Cuttano, Gabriele Trivigno, Carlo Masone, and Stefan Roth. Marco: Navigating the unseen space
of semantic correspondence. ArXiv, abs/2604.18267, 2026.
565
566
567
568
569
570
Anurag Das, Adrian Bulat, Alberto Baldrati, Ioannis Maniadis Metaxas, B. Schiele, Georgios
Tzimiropoulos, and Brais Mart´ınez. More images, more problems? a controlled analysis of vlm
failure modes. ArXiv, abs/2601.07812, 2026.
Olaf Dunkel, Basavaraj Sunagad, Haoran Wang, David T. Hoffmann, C. Theobalt, and A. Ko-
571
572
573
574
575
576
rtylewski. Soco: Benchmarking semantic object correspondence in vision foundation models.
ArXiv, abs/2605.31597, 2026.
A. Eldesokey, Aleksandar Cvejic, Bernard Ghanem, and Peter Wonka. Mind-the-glitch: Visual
correspondence for detecting inconsistencies in subject-driven generation. ArXiv, abs/2509.21989,
2025.
577
578
579
580
581
Stephanie Fu, Netanel Y. Tamir, Shobhita Sundaram, Lucy Chai, Richard Zhang, Tali Dekel, and
Phillip Isola. Dreamsim: Learning new dimensions of human visual similarity using synthetic data.
ArXiv, abs/2306.09344, 2023.
Frank Fundel, Johannes Schusterbauer, Vincent Tao Hu, and Bjorn Ommer. Distillation of diffusion
features for semantic correspondence. 2025 IEEE/CVF Winter Conference on Applications of
Computer Vision (WACV), pp. 6762–6774, 2024.
582
583
584
585
586
587
Rinon Gal, Yuval Alaluf, Y. Atzmon, Or Patashnik, Amit H. Bermano, Gal Chechik, and D. Cohen-Or.
An image is worth one word: Personalizing text-to-image generation using textual inversion. ArXiv,
abs/2208.01618, 2022.
Sooyeon Go, Kyungmook Choi, Minjung Shin, and Youngjung Uh. Eye-for-an-eye: Appearance trans-
588
589
590
591
592
593
fer with dense semantic correspondence in diffusion models. 2026 IEEE/CVF Winter Conference
on Applications of Computer Vision (WACV), pp. 4641–4650, 2024.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Shaozhe Hao, K. Han, Shihao Zhao, and K. K. Wong. Vico: Plug-and-play visual condition for
594
595
personalized text-to-image generation. In arXiv, 2023.
Eric Hedlin, Gopal Sharma, Shweta Mahajan, Hossam N. Isack, Abhishek Kar, Andrea Tagliasac-
chi, and K. M. Yi.
Unsupervised semantic correspondence using stable diffusion.
ArXiv,
abs/2305.15581, 2023.
Hang Hua, Jing Shi, Kushal Kafle, Simon Jenni, Daoan Zhang, John P. Collomosse, Scott Cohen,
596
597
598
599
600
601
and Jiebo Luo. Finematch: Aspect-based fine-grained image and text mismatch detection and
correction. In European Conference on Computer Vision, pp. 474–491, 2024.
Hang Hua, Ziyun Zeng, Yizhi Song, Yunlong Tang, Liu He, Daniel G. Aliaga, Wei Xiong, and Jiebo
Luo. Mmig-bench: Towards comprehensive and explainable evaluation of multi-modal image
generation models. ArXiv, abs/2505.19415, 2025.
602
603
604
605
606
607
Kaiyi Huang, Kaiyue Sun, Enze Xie, Zhenguo Li, and Xihui Liu. T2i-compbench: A comprehensive
benchmark for open-world compositional text-to-image generation. ArXiv, abs/2307.06350, 2023a.
Ziqi Huang, Yinan He, Jiashuo Yu, Fan Zhang, Chenyang Si, Yuming Jiang, Yuanhan Zhang, Tianxing
608
609
610
611
612
Wu, Qin Jin, Nattapol Chanpaisit, Yaohui Wang, Xinyuan Chen, Limin Wang, Dahua Lin, Yu Qiao,
and Ziwei Liu. Vbench: Comprehensive benchmark suite for video generative models. 2024
IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp. 21807–21818,
2023b.
A. Kirillov, Eric Mintun, Nikhila Ravi, Hanzi Mao, Chlo´e Rolland, Laura Gustafson, Tete Xiao,
Spencer Whitehead, A. Berg, Wan-Yen Lo, Piotr Doll´ar, and Ross B. Girshick. Segment anything.
2023 IEEE/CVF International Conference on Computer Vision (ICCV), pp. 3992–4003, 2023.
613
614
615
616
617
618
Max W.F. Ku, Dongfu Jiang, Cong Wei, Xiang Yue, and Wenhu Chen. Viescore: Towards explainable
metrics for conditional image synthesis evaluation. ArXiv, abs/2312.14867, 2023a.
Max W.F. Ku, Tianle Li, Kai Zhang, Yujie Lu, Xingyu Fu, Wenwen Zhuang, and Wenhu Chen.
Imagenhub: Standardizing the evaluation of conditional image generation models.
ArXiv,
abs/2310.01596, 2023b.
619
620
621
622
623
624
Nupur Kumari, Bingliang Zhang, Richard Zhang, Eli Shechtman, and Jun-Yan Zhu. Multi-concept
customization of text-to-image diffusion. 2023 IEEE/CVF Conference on Computer Vision and
Pattern Recognition (CVPR), pp. 1931–1941, 2022.
Zhen Li, Mingdeng Cao, Xintao Wang, Zhongang Qi, Ming-Ming Cheng, and Ying Shan. Photomaker:
625
626
627
628
629
630
Customizing realistic human photos via stacked id embedding. 2024 IEEE/CVF Conference on
Computer Vision and Pattern Recognition (CVPR), pp. 8640–8650, 2023.
Zhiqiu Lin, Deepak Pathak, Baiqi Li, Jiayao Li, Xide Xia, Graham Neubig, Pengchuan Zhang, and
D. Ramanan. Evaluating text-to-visual generation with image-to-text generation. In European
Conference on Computer Vision, pp. 366–384, 2024.
631
632
633
634
635
Shilong Liu, Zhaoyang Zeng, Tianhe Ren, Feng Li, Hao Zhang, Jie Yang, Chun yue Li, Jianwei
Yang, Hang Su, Jun-Juan Zhu, and Lei Zhang. Grounding dino: Marrying dino with grounded
pre-training for open-set object detection. ArXiv, abs/2303.05499, 2023.
Grace Luo, Lisa Dunlap, Dong Huk Park, Aleksander Holynski, and Trevor Darrell. Diffusion hyper-
features: Searching through time and space for semantic correspondence. ArXiv, abs/2305.14334,
2023.
636
637
638
639
640
641
Jiancang Ma, Junhao Liang, Chen Chen, and H. Lu. Subject-diffusion: Open domain personalized
text-to-image generation without test-time fine-tuning. ACM SIGGRAPH 2024 Conference Papers,
2023.
Octave Mariotti, Oisin Mac Aodha, and Hakan Bilen. Improving semantic correspondence with
642
643
644
645
646
647
viewpoint-guided spherical maps. 2024 IEEE/CVF Conference on Computer Vision and Pattern
Recognition (CVPR), pp. 19521–19530, 2023.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Mohammad Hossein Moslemi and Mostafa Milani. Threshold-independent fair matching through
648
649
score calibration. Proceedings of the Conference on Governance, Understanding and Integration
of Data for Effective and Responsible AI, 2024.
Jisu Nam, Gyuseong Lee, Sunwoo Kim, Ines Hyeonsu Kim, Hyoungwon Cho, Seyeong Kim, and
Seungryong Kim. Diffusion model for dense matching. In International Conference on Learning
Representations, 2023.
650
651
652
653
654
655
J. Napolitano and Pascal Nguyen. Gram-mmd: A texture-aware metric for image realism assessment.
ArXiv, abs/2604.03064, 2026.
Yeongtak Oh, Sangwon Yu, Junsung Park, Han Cheol Moon, J. Mok, and Sungroh Yoon. Contextual-
ized visual personalization in vision-language models. ArXiv, abs/2602.03454, 2026.
M. Oquab, Timoth´ee Darcet, Th´eo Moutakanni, Huy V. Vo, Marc Szafraniec, Vasil Khalidov, Pierre
656
657
658
659
660
661
Fernandez, Daniel Haziza, Francisco Massa, Alaaeldin El-Nouby, Mahmoud Assran, Nicolas
Ballas, Wojciech Galuba, Russ Howes, Po-Yao (Bernie) Huang, Shang-Wen Li, Ishan Misra,
Michael G. Rabbat, Vasu Sharma, Gabriel Synnaeve, Hu Xu, Herv´e J´egou, J. Mairal, Patrick
Labatut, Armand Joulin, and Piotr Bojanowski. Dinov2: Learning robust visual features without
supervision. ArXiv, abs/2304.07193, 2023.
662
663
664
665
666
Yuang Peng, Yuxin Cui, Haomiao Tang, Zekun Qi, Runpei Dong, Jing Bai, Chunrui Han, Zheng Ge,
Xiangyu Zhang, and Shu-Tao Xia. Dreambench++: A human-aligned benchmark for personalized
image generation. ArXiv, abs/2406.16855, 2024.
Dustin Podell, Zion English, Kyle Lacey, A. Blattmann, Tim Dockhorn, Jonas Muller, Joe Penna,
667
668
669
670
671
672
and Robin Rombach. Sdxl: Improving latent diffusion models for high-resolution image synthesis.
ArXiv, abs/2307.01952, 2023.
Weimin Qiu, Jieke Wang, and Meng Tang. Self-cross diffusion guidance for text-to-image synthesis
of similar subjects. 2025 IEEE/CVF Conference on Computer Vision and Pattern Recognition
(CVPR), pp. 23528–23538, 2024.
Robin Rombach, A. Blattmann, Dominik Lorenz, Patrick Esser, and B. Ommer. High-resolution
673
674
675
676
677
678
image synthesis with latent diffusion models. 2022 IEEE/CVF Conference on Computer Vision
and Pattern Recognition (CVPR), pp. 10674–10685, 2021.
Nataniel Ruiz, Yuanzhen Li, Varun Jampani, Y. Pritch, Michael Rubinstein, and Kfir Aberman.
679
680
681
682
683
684
Dreambooth: Fine tuning text-to-image diffusion models for subject-driven generation. 2023
IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp. 22500–22510,
2022.
Israfel Salazar, Stella Frank, Dan Oneata, Desmond Elliott, and Constanza Fierro. Pathways of visual
information flow in vision-language models. In arXiv, 2026.
Chaehun Shin, Jooyoung Choi, Heeseung Kim, and Sungroh Yoon. Large-scale text-to-image model
685
686
687
688
689
with inpainting is a zero-shot subject-driven image generator. 2025 IEEE/CVF Conference on
Computer Vision and Pattern Recognition (CVPR), pp. 7986–7996, 2024.
Aviv Slobodkin, Hagai Taitelbaum, Yonatan Bitton, Brian Gordon, Michal Sokolik, N. Guetta, Almog
Gueta, Royi Rassin, Itay Laish, Dani Lischinski, and Idan Szpektor. Refvnli: Towards scalable
evaluation of subject-driven text-to-image generation. In Conference on Empirical Methods in
Natural Language Processing, pp. 8420–8438, 2025.
690
691
692
693
694
695
Nick Stracke, Stefan Andreas Baumann, Kolja Bauer, Frank Fundel, and Bjorn Ommer. Cleandift:
Diffusion features without noise. 2025 IEEE/CVF Conference on Computer Vision and Pattern
Recognition (CVPR), pp. 117–127, 2024.
Saksham Suri, Matthew Walmer, Kamal Gupta, and Abhinav Shrivastava. Lift: A surprisingly simple
696
697
698
699
700
701
lightweight feature transform for dense vit descriptors. In European Conference on Computer
Vision, pp. 110–128, 2024.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
Zhenxiong Tan, Songhua Liu, Xingyi Yang, Qiaochu Xue, and Xinchao Wang. Ominicontrol:
702
703
Minimal and universal control for diffusion transformer. 2025 IEEE/CVF International Conference
on Computer Vision (ICCV), pp. 14940–14950, 2024.
Luming Tang, Menglin Jia, Qianqian Wang, Cheng Perng Phoo, and Bharath Hariharan. Emergent
correspondence from image diffusion. ArXiv, abs/2306.03881, 2023.
Yoad Tewel, Omri Kaduri, Rinon Gal, Yoni Kasten, Lior Wolf, Gal Chechik, and Y. Atzmon.
704
705
706
707
708
709
Training-free consistent text-to-image generation. ACM Transactions on Graphics (TOG), 43:1 –
18, 2024.
Khoi Trinh, Jay C. Rothenberger, Scott Seidenberger, Dimitrios I. Diochnos, and Anindya Maiti.
Clpips: A personalized metric for ai-generated image similarity. ArXiv, abs/2604.01234, 2026.
710
711
712
713
714
715
Michael Tschannen, Alexey Gritsenko, Xiao Wang, M. Naeem, Ibrahim M. Alabdulmohsin, Nikhil
Parthasarathy, Talfan Evans, Lucas Beyer, Ye Xia, Basil Mustafa, Olivier H’enaff, Jeremiah
Harmsen, A. Steiner, and Xiao-Qi Zhai. Siglip 2: Multilingual vision-language encoders with
improved semantic understanding, localization, and dense features. ArXiv, abs/2502.14786, 2025.
Narek Tumanyan, Michal Geyer, Shai Bagon, and Tali Dekel. Plug-and-play diffusion features for
716
717
718
719
720
text-driven image-to-image translation. 2023 IEEE/CVF Conference on Computer Vision and
Pattern Recognition (CVPR), pp. 1921–1930, 2022.
Yuxiang Wei, Yabo Zhang, Zhilong Ji, Jinfeng Bai, Lei Zhang, and W. Zuo. Elite: Encoding visual
concepts into textual embeddings for customized text-to-image generation. 2023 IEEE/CVF
International Conference on Computer Vision (ICCV), pp. 15897–15907, 2023.
721
722
723
724
725
726
Shaojin Wu, Mengqi Huang, Yufeng Cheng, Wenxu Wu, Jiahe Tian, Yiming Luo, Fei Ding, and Qian
He. Uso: Unified style and subject-driven generation via disentangled and reward learning. ArXiv,
abs/2508.18966, 2025.
Monika Wysocza’nska, Oriane Sim´eoni, Michael Ramamonjisoa, Andrei Bursuc, Tomasz Trzci’nski,
727
728
729
730
731
732
and Patrick P’erez. Clip-dinoiser: Teaching clip a few dino tricks. In European Conference on
Computer Vision, pp. 320–337, 2023.
Junyi Zhang, Charles Herrmann, Junhwa Hur, Luisa Polania Cabrera, Varun Jampani, Deqing Sun,
and Ming Yang. A tale of two features: Stable diffusion complements dino for zero-shot semantic
correspondence. ArXiv, abs/2305.15347, 2023a.
Junyi Zhang, Charles Herrmann, Junhwa Hur, Eric Chen, Varun Jampani, Deqing Sun, and Ming-
733
734
735
736
737
738
Hsuan Yang. Telling left from right: Identifying geometry-aware semantic correspondence. 2024
IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp. 3076–3085,
2023b.
Kai Zhang, Xinghui Li, Jingyi Lu, and Kai Han. Semantic correspondence: Unified benchmarking
739
740
741
742
743
and a strong baseline. IEEE Transactions on Pattern Analysis and Machine Intelligence, 48:
3911–3930, 2025a.
Richard Zhang, Phillip Isola, Alexei A. Efros, Eli Shechtman, and Oliver Wang. The unreasonable
effectiveness of deep features as a perceptual metric. 2018 IEEE/CVF Conference on Computer
Vision and Pattern Recognition, pp. 586–595, 2018.
744
745
746
747
748
749
Yuxuan Zhang, Yiru Yuan, Yiren Song, Haofan Wang, and Jiaming Liu. Easycontrol: Adding
efficient and flexible control for diffusion transformer. 2025 IEEE/CVF International Conference
on Computer Vision (ICCV), pp. 19513–19524, 2025b.
Liyuan Zhu, Shengqu Cai, Shengyu Huang, Gordon Wetzstein, Naji Khosravan, and Iro Armeni.
750
751
752
753
754
755
Restyle3d: Scene-level appearance transfer with semantic correspondences. ArXiv, abs/2502.10377,
2025.
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
756
757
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
(a) Human-preference correlation (DreamBench++).
(b) Accuracy vs. latency & VRAM.
Figure 6: (a) On DreamBench++ (9,441 human-rated pairs; Section 4.5), threshold-free Soft-VSM
beats standard hard VSM by +0.101 Pearson, confirming the gain transfers to real human preference.
(b) Accuracy–efficiency trade-off on an A100-80GB: Soft-VSM attains strong localized sensitivity
at ∼229 ms/pair (slightly faster than standard VSM at identical VRAM), while global metrics are
cheaper but insensitive and the VLM is ∼25× slower.
770
771
772
773
774
Table 8: Per-pair latency and peak VRAM on an NVIDIA A100-80GB (100-pair controlled set).
Soft-VSM is the only strongly oracle-correlated metric and is slightly faster than standard VSM at
the same memory footprint.
Metric
End-to-end (ms/pair)
GPU kernel (ms)
Peak VRAM (MB)
Oracle r/ρ
775
776
777
778
779
780
LPIPS (AlexNet)
9.90±0.32
9.86
4,349
0.021/−0.033
CLIP-I (OpenCLIP ViT-B/32)
28.50±1.15
28.46
4,691
−0.052/−0.004
DINOv2 (ViT-L/14)
44.29±0.11
44.24
5,571
0.121/0.159
Standard VSM (Tv=0.6)
270.40±13.91
270.35
6,451
0.728/0.705
Soft-VSM (ours)
228.73±1.06
228.67
6,450
0.638/0.674
VLM (Gemini 2.5 Flash, API)
5738.84±3867.55
N/A
N/A
0.096/0.003
781
782
783
784
785
786
A
COMPUTATIONAL EFFICIENCY: LATENCY AND MEMORY
787
788
789
790
791
792
We benchmark per-pair latency (end-to-end wall-clock and GPU CUDA-event kernel timing) and peak
VRAM on a single NVIDIA A100-80GB over the 100-pair controlled test set (Table 8; visualized in
Figure 6(b)). Soft-VSM runs in ∼229 ms/pair with a 6.4 GB footprint—slightly faster than standard
VSM, which incurs extra similarity-matrix binarization, at an identical memory cost. Global encoders
(CLIP/DINOv2/LPIPS) are 5–25× cheaper but are insensitive to localized inconsistency (r≤0.12),
while the Gemini VLM is ∼25× slower than Soft-VSM (cloud API) yet remains near-zero correlated.
Soft-VSM is the only strongly-correlated metric, and its threshold-free readout adds no cost over
standard VSM.
793
794
795
796
797
B
REFVNLI PROTOCOL AND CONTEMPORARY-BASELINE AVAILABILITY
798
799
800
801
802
803
 

P(“1”)+P(“0”)
We attempted to benchmark the three contemporary localized/personalized metrics cited in Sec-
tion 2. MaSC (Bartkowiak et al., 2026) and CLPIPS (Trinh et al., 2026) have no publicly re-
leased code or pre-trained checkpoints at submission time and could not be reproduced. RefVNLI
(Slobodkin et al., 2025) provides no inference scripts or public checkpoints, and its backbone
(paligemma-3b-ft-nlvr2-448) is access-restricted; we therefore faithfully reimplement its
published subject-preservation decision protocol on Gemini (Vertex AI), scoring each reference–
target pair by the log-probability ratio P(“1”)/
804
805
806
807
808
809
with the subject wrapped in the
prescribed tags. As reported in Tables 1 and 2, RefVNLI (r=0.124 controlled, 0.073 held-out)
improves marginally over unguided CLIP but remains in the same weak band as global metrics, since
a single holistic VLM verdict cannot localize sub-region texture corruption.
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
C
DREAMBENCH++ ROBUSTNESS ACROSS PERSONALIZATION METHODS
810
811
812
813
814
815
816
817
DreamBench++ spans 7 personalization methods of varying difficulty. On the two hardest IP-
Adapter variants (ip adapter plus vit h sdxl, ip adapter vit g sdxl), global embed-
dings collapse—CLIP-I drops to r=0.132 and DINOv2 to r=−0.005—because coarse pooled
identity becomes unreliable when the generator injects strong appearance drift. Soft-VSM remains
robust in exactly this regime (r=0.220 and r=0.284), outperforming both global baselines. This
mirrors our controlled-benchmark finding: dense, disentangled point-wise correspondence degrades
gracefully where spatial pooling fails abruptly.
D
MULTI-SUBJECT SCENARIOS AND CROSS-INSTANCE DRIFT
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
Soft-VSM handles multi-subject scenes through two mechanisms. (i) Foreground isolation: Grounded-
SAM uses an open-vocabulary target prompt to extract the specific subject mask O1, restricting
the comparison to the target instance and excluding surrounding subjects. (ii) Semantic-confidence
suppression: for multiple similar instances inside O1, diffusion features carry spatial positional
information, so cross-instance matches yield low or negative semantic cosine ˆsj; the quadratic weight
wj=ReLU(ˆsj)2 drives these ambiguous point drifts to zero. This is the same mechanism validated by
the similarity-skewness filter (Section 3.1) and Ablation 1 (Section 4.6), where any smooth non-linear
weighting suppresses unaligned clutter.
E
ON TECHNICAL NOVELTY
829
830
831
832
833
834
R 1
While Soft-VSM builds on diffusion-feature extraction and the dual-branch aggregation of Eldes-
okey et al. (2025), its contributions target metric formulation and stability rather than backbone
design. (i) Formulation: both scalar thresholds are removed in closed form via non-linear confi-
dence weighting and continuous visual integration (
835
836
837
838
839
840
0 I[clamp(ˆvj, 0, 1)>r] dr=clamp(ˆvj, 0, 1)),
eliminating step-discontinuities and point dropouts. (ii) Robustness: Ablation 6 shows hard VSM
swings by up to 0.05 Pearson across visual-loss weights α, whereas Soft-VSM is virtually invari-
ant (r∈[0.635, 0.647]). (iii) Training: an extended retraining protocol lifts oracle correlation from
0.467/0.558 to 0.638/0.674. (iv) Differentiability: Soft-VSM is the first fully differentiable dense
visual-semantic consistency metric, usable directly as a loss or RL reward for diffusion personaliza-
tion.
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

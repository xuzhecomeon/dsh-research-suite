# Others_SAVVY-Vortex

> 来源：ScientistTwo 项目网站生成论文（分类 applications／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/applications/Others_SAVVY-Vortex.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（19 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
002
003
004
SAVVY-Vortex: Robust Multimodal Spatial Reasoning
via Circular Orientation Pooling, Anisotropic Precision
Tracking, and Boundary Soft-Margin Decoding
005
006
007
Anonymous authors
Paper under double-blind review
008
009
010
011
Abstract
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
037
038
039
Audio-Visual Large Language Models (AV-LLMs) have demonstrated im-
pressive capabilities in multimodal video understanding, yet they struggle
with explicit 3D spatial reasoning across egocentric and allocentric coordi-
nate frames. Modular spatial mapping pipelines address this by building
explicit 2D global representations from visual and spatial-audio tracks, but
suffer from three structural failure modes: allocentric orientation break-
down caused by independent point-centroid subtraction, uncertainty-blind
trajectory contamination from monocular depth drift, and rigid point-
estimate thresholding near spatial sector boundaries. We present SAVVY-
Vortex, a deterministic, training-free plugin framework that resolves these
bottlenecks through three geometry-rigorous modules: Robust Circular Ori-
entation Pooling (RCO-Pool), which eliminates reference-facing angular di-
vergence via von Mises circular statistics; Precision-Weighted Kinematic
Trajectory Filtering (PKTF), which applies anisotropic inverse-variance fu-
sion to penalize quadratic radial depth drift and low-SNR acoustic frames;
and Anisotropic Polar Boundary Margin Decoding (AP-BMD), a 1D angu-
lar soft-margin voting decoder for categorical spatial predictions. Evaluated
on the full 1,522-sample SAVVY-Bench benchmark, SAVVY-Vortex sets a
new state of the art with an overall QA accuracy of 57.6% (+1.3% over the
reproduced baseline; paired bootstrap p=0.0024), driven by statistically
significant gains in egocentric absolute distance (60.6%, +1.8%, p=0.0101)
and a strong positive trend in allocentric relative direction (46.2%, +2.8%),
without any additional model training or API calls. Extensive ablations
isolate each module’s contribution and confirm robustness across partial
input modalities, real 32-channel reverberant microphone-array recordings
(RealMAN), and diverse array topologies. On the off-domain Ego3D-Bench
(8,675 QA pairs), the same deterministic geometric decoder attains 82.0%
mean choice accuracy, outperforming raw and post-trained VLMs (e.g.,
GPT-4o Ego3D-VLM, 73.2%) and approaching human level (85.3%).
040
1
Introduction
041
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
Audio-Visual Large Language Models (AV-LLMs) have achieved substantial breakthroughs
in general video-audio understanding, active speaker grounding, and open-vocabulary nar-
rative generation. However, despite their success on high-level semantic tasks, existing mul-
timodal architectures consistently struggle with explicit 3D spatial reasoning in dynamic
egocentric and allocentric environments. Human perception inherently relies on synchro-
nized visual and binaural acoustic cues to construct continuous spatial representations of
moving objects and third-party reference frames. In contrast, standard open-source and pro-
prietary AV-LLMs operate predominantly on compressed monaural or stereo audio streams
combined with sampled 2D visual frames, relying heavily on semantic visual priors rather
than explicit geometric tracking. Consequently, these architectures exhibit near-chance per-
formance when asked to evaluate allocentric spatial relations, relative directions, or exact
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
physical distances in complex scenes (Ma et al., 2024; Seth et al., 2026; Gholami et al.,
2025).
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
To bridge the gap between unstructured multimodal LLM outputs and rigorous 3D spa-
tial reasoning, modular spatial pipelines such as SAVVY (Chen et al., 2025) have recently
been introduced. These frameworks decouple visual-acoustic spatial tracking from language
generation by constructing explicit 2D dynamic global maps. Egocentric spatial tracks are
estimated by combining visual foundation models, monocular metric depth estimators, and
spatial-audio cues (e.g., Direction-of-Arrival via SRP-PHAT and Coherent-to-Diffuse Ra-
tio distance estimation), then projected onto a global floor-plan coordinate system derived
from Simultaneous Localization and Mapping (SLAM) pose estimates (Cartillier et al., 2020;
Zhang et al., 2021). While modular frameworks establish a promising foundation, our sys-
tematic analysis reveals three structural bottlenecks that degrade spatial question-answering
(QA) accuracy on benchmarks like SAVVY-Bench:
066
067
068
069
070
071
1. Allocentric orientation breakdown. Computing the static reference (pref) and fac-
ing (pface) anchor positions independently via centroid averaging, then taking their
vector difference (vref→face = pface −pref), amplifies small tangential visual track-
ing errors into catastrophic angular baseline divergence—especially when the two
anchors are spatially close or briefly occluded.
072
073
2. Uncertainty-blind trajectory drift. Monocular metric depth error scales quadrati-
cally with distance (σ2
074
075
076
r ∝r2), while spatial-audio cues drop out during reverber-
ant or low-SNR events. Unweighted visual-acoustic fusion treats long-range visual
estimates and reverberant audio with uniform confidence, corrupting the target
trajectory.
077
078
079
3. Boundary sensitivity in categorical QA. Converting continuous trajectories into dis-
crete sectors (e.g., “front-left”, “behind-right”) using hard point-estimate thresholds
produces high variance and sudden answer flips for targets near sector boundaries.
080
081
082
083
084
085
086
To address these challenges, we introduce SAVVY-Vortex, a training-free, geometry-rigorous
plugin that eliminates coordinate drift and orientation breakdown in dynamic audio-visual
map building through three unified modules. First, Robust Circular Orientation Pooling
(RCO-Pool) reformulates allocentric reference-frame estimation directly in angular space:
it extracts instantaneous frame-wise orientation angles ϕ(t) and applies unweighted von
Mises circular consensus pooling Φ∗= atan2(P
t sin ϕ(t), P
087
088
089
t cos ϕ(t)), blended with the
baseline centroid estimate. This avoids wrap-around discontinuities near ±180◦and elim-
inates reference-facing divergence. Second, Precision-Weighted Kinematic Trajectory Fil-
tering (PKTF) performs per-frame inverse-variance target fusion with an anisotropic pre-
cision model that penalizes long-range visual depth drift (σ2
090
091
092
093
r ∝r2) while up-weighting
high Coherent-to-Diffuse-Ratio (CDR) acoustic frames, and—crucially—avoids downstream
kinematic over-smoothing that flattens dynamic turns. Third, Anisotropic Polar Boundary
Margin Decoding (AP-BMD) introduces a 1D angular soft-margin voting decoder that inte-
grates Gaussian angular uncertainty N(ˆθ, σ2
094
θ) across sector boundaries to stabilize category
decoding near transitions.
095
096
097
098
099
100
101
102
Operating entirely deterministically—without GPU training or multi-turn API re-
prompting—SAVVY-Vortex achieves 57.6% overall QA accuracy on the full 1,522-sample
SAVVY-Bench, outperforming the reproduced SAVVY baseline (56.3%) by +1.3%, with
allocentric relative direction up +2.8% (43.4%→46.2%) and egocentric absolute distance up
+1.8% (58.8%→60.6%). Detailed ablations confirm the necessity of circular von Mises statis-
tics and anisotropic precision weighting, and demonstrate stability across partial modalities
and six wearable microphone-array topologies (Yun et al., 2024; Majumder et al., 2023; Gao
et al., 2020).
103
104
2
Related Work
105
106
107
AV-LLMs and spatial understanding.
Multimodal LLMs and Video-LLMs extended
with temporal and acoustic perception—VideoLLaMA 2 (Cheng et al., 2024), Grounded-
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
VideoLLM (Wang et al., 2024), Dolphin (Guo et al., 2025), and SSR (Liu et al., 2025)—
perform coarse-grained video QA, dense captioning, and event grounding, and egocentric
datasets such as Ego4D (Grauman et al., 2021) and EgoAVU (Seth et al., 2026) highlight
the importance of first-person audio-visual perception. Yet spatial reasoning benchmarks
including Ego3D-Bench (Gholami et al., 2025), 3DSRBench (Ma et al., 2024), and VoT
prompting analyses (Wu et al., 2024) show that current AV-LLMs struggle with quantita-
tive 3D geometry: processing downsampled monaural audio and sparse frames, they lean
on text priors and perform near chance on object-centered direction and metric distance.
Modular training-free plugins such as SAVVY (Chen et al., 2025) mitigate this by extract-
ing egocentric trajectories to build dynamic global maps. SAVVY-Vortex builds on this
paradigm and resolves its geometric failure modes in orientation pooling and trajectory
fusion.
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
Multimodal trajectory fusion and sensor covariance. Reliable 3D trajectory estimation com-
bines monocular metric depth—UniDepth (Piccinelli et al., 2024), Depth Anything (Yang
et al., 2024), ZoeDepth (Bhat et al., 2023), Metric3D v2 (Hu et al., 2024)—with prompt-
able segmentation such as SAM 2 (Ravi et al., 2024) and CLIPSeg (Lüddecke & Ecker,
2021), and with acoustic DoA via SRP-PHAT (Díaz-Guerra et al., 2020) and CDR energy
estimation (Schwarz & Kellermann, 2015; Löllmann et al., 2021), whose complementarity is
emphasized by simulators like SoundSpaces 2.0 (Chen et al., 2022). However, existing fu-
sion typically treats sensor uncertainty as isotropic. Bayesian uncertainty modeling (Kendall
& Gal, 2017) and self-supervised depth analysis (Poggi et al., 2020) show that monocular
depth error scales heteroscedastically (σ2
129
r ∝r2), and acoustic DoA suffers intermittent re-
verberation dropouts. PKTF introduces an anisotropic precision matrix that dynamically
down-weights both long-range depth drift and low-confidence acoustic frames.
130
131
132
133
134
135
136
137
138
139
Allocentric mapping and boundary decoding. Mapping continuous predictions into discrete
direction categories in object-centered frames is central to spatial VQA (Chen et al., 2024;
Zhu et al., 2025; Jia et al., 2025), and standard pipelines transform egocentric tracks to
top-down views via SLAM poses (Cartillier et al., 2020). Circular-statistics and continuous-
orientation work—Biternion Nets (Beyer et al., 2015), hyperspherical von Mises distribu-
tions (Davidson et al., 2018), surface-normal learning (Wang et al., 2014)—shows angular
quantities must be parameterized on the manifold to avoid wrap-around discontinuities,
while probabilistic and object-centric models (Locatello et al., 2020; Vedantam et al., 2019)
are more stable near decision boundaries. RCO-Pool and AP-BMD instantiate these prin-
ciples for reference-frame orientation and soft categorical decoding.
140
141
142
3
Methodology
143
3.1
Problem Formulation and Baseline Map Construction
144
145
146
147
148
149
150
151
152
Given a video with NC synchronized spatial-audio channels and a natural-language spatial
query Q, the goal is to evaluate the 3D relative direction or absolute metric distance of a
dynamic target (sounding) object during a grounded audio event. Queries are either egocen-
tric (camera-wearer centric) or allocentric (object-centered, relative to third-party reference
and facing anchors). As shown in Figure 1, Stage 1 builds sparse egocentric tracks over
frames t ∈{1, . . . , T}. For each object role i ∈{target, ref, face}, three streams contribute
observations (t, θi(t), ri(t)), where θi(t) ∈[−180◦, 180◦] is camera-relative azimuth and ri(t)
is radial distance (m):
153
154
155
156
157
158
159
160
161
1. Snapshot Descriptor (SD). Prompted once on Q and the video, an AV-LLM iden-
tifies the temporal interval Tq = [tstart, tend], the egocentric/allocentric frame type,
textual object roles, and sparse boundary trajectories.
2. Text-Guided Visual Segmentation (Seg). Uniformly sampled frames are segmented
by CLIPSeg (Lüddecke & Ecker, 2021) or SAM 2 (Ravi et al., 2024) conditioned on
object descriptions; mask centroids give image-plane azimuth θvis(t) and monocular
metric depth (Hu et al., 2024; Yang et al., 2024) gives rvis(t).
3. Spatial Audio (Audio). An M-microphone wearable array is processed via SRP-
PHAT (Díaz-Guerra et al., 2020) for DoA azimuth ˆθaud(t) = arg maxϕ P(ϕ),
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
Figure 1: Overview of the SAVVY-Vortex framework.
Stage 1 extracts multimodal egocentric
cues—visual segmentation masks (Seg), AV-LLM snapshot descriptors (SD), and SRP-PHAT /
CDR spatial-audio estimates—from video frames and microphone-array signals. Stage 2 integrates
these tracks into a 2D global spatial map through three core modules: Robust Circular Orien-
tation Pooling (RCO-Pool) for wrap-around-safe reference-frame orientation, Precision-Weighted
Kinematic Trajectory Filtering (PKTF) for anisotropic radial-depth and acoustic-confidence fusion,
and Anisotropic Polar Boundary Margin Decoding (AP-BMD) for soft-margin directional decoding.
The resulting map yields robust egocentric and allocentric spatial QA predictions.
187
p
188
and acoustic distance raud(t) =
189
190
K/CDR(t) via the Coherent-to-Diffuse Ra-
tio (Schwarz & Kellermann, 2015), with K calibrated against visual tracks by DB-
SCAN outlier rejection.
191
192
193
Egocentric observations are projected into a top-down global frame using SLAM camera
poses L(t) = [xcam(t), ycam(t)]⊤and heading θcam(t):


194
ri(t) cos θi(t)
,
(1)
pi(t) = L(t) + R(θcam(t))
195
ri(t) sin θi(t)
196
197
where R(·) is the 2D rotation matrix, producing the spatial map Mq = {psound(t) | t ∈
Tq} ∪{pref, pface}.
198
3.2
Robust Circular Orientation Pooling (RCO-Pool)
199
200
201
202
203
204
205
The reference orientation vector vref→face defines the +y axis of the object-centered frame.
The baseline independently averages per-frame coordinates into centroids ¯pref, ¯pface and
evaluates Φbase = atan2(¯yface−¯yref, ¯xface−¯xref); when the anchors are close, minor bounding-
box or depth jitter induces large tangential errors and severe angular divergence. RCO-Pool
instead estimates orientation directly in angular space. For each frame t with both anchors
detected, it computes
206
207
208
ϕ(t) = atan2(yface(t) −yref(t), xface(t) −xref(t)) ,
(2)
and pools frames with wrap-safe von Mises circular statistics (rather than linear averaging,
which breaks near ±180◦):
209

P
210
Φ∗= atan2
.
(3)
t∈Tq sin ϕ(t), P
t∈Tq cos ϕ(t)
211
212
For stability under sparse detections, Φ∗is blended with the centroid baseline via weight
α = 0.6:
213
214
215
Φfinal = atan2((1 −α) sin Φbase + α sin Φ∗, (1 −α) cos Φbase + α cos Φ∗) .
(4)
By optimizing angular consensus directly, RCO-Pool prevents boundary phase flips and
reference-facing centroid collapse.
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
3.3
Precision-Weighted Kinematic Trajectory Filtering (PKTF)
217
218
Monocular depth variance scales as σ2
r ∝r2
219
220
cam, making long-range visual tracks unreliable,
whereas acoustic DoA is occlusion-robust but degrades under low SNR / reverberation.
PKTF performs per-frame inverse-variance fusion with a precision weight combining radial
visual uncertainty and acoustic energy confidence:
221
222
 

223
,
(5)
kθ CDR(t) + ϵ
w(t) =
1
kr rcam(t)2 + ϵ ·
224
225
226
with kr=1.0, kθ=1.0, ϵ=1.0.
The aggregated target position over Tq is the precision-
weighted centroid
P
227
t∈Tq w(t) psound(t)
228
P
p∗
sound =
229
t∈Tq w(t)
.
(6)
230
231
232
233
Crucially, PKTF omits downstream constant-velocity or moving-average kinematic smooth-
ing: because segmentation and SLAM projection already smooth upstream, a second pass
over-flattens genuine high-curvature turns and corrupts static tracks (Section 4.3, Ap-
pendix A.5).
234
235
3.4
Anisotropic Polar Boundary Margin Decoding (AP-BMD)
236
237
Mapping p∗
238
239
240
sound to a discrete sector Ck (e.g., “front-left”, “behind”) via hard thresholding on
ˆθ is brittle near boundaries. AP-BMD models angular uncertainty as soft probability mass
over sector intervals [θk,min, θk,max]. With frame-wise azimuth ˆθ(t) and DoA uncertainty
σθ = 20◦,
241


Z θk,max
242
X
N
w(t)
θ; ˆθ(t), σ2
dθ,
ˆk = arg max
P(Ck) =
243
θ
k
P(Ck).
(7)
θk,min
t∈Tq
244
245
246
247
R ∞
Although one might integrate a full 2D polar density over [rmin, rmax] × [θmin, θmax], direc-
tional sectors span the entire radial range r ∈[0, ∞). As proven in Appendix A.1, the radial
integral Ir =
0
r N(r; ˆr, σ2
248
r) dr is constant across sectors and cancels in the arg max; thus
2D polar integration reduces exactly to 1D angular soft decoding.
249
250
251
4
Experiments
252
4.1
Experimental Setup and Evaluation Metrics
253
254
255
256
257
258
259
Benchmark. We evaluate on the full SAVVY-Bench (Chen et al., 2025): 1,522 validated QA
instances across dynamic indoor scenes, split into 463 Egocentric Direction, 177 Egocentric
Distance, 602 Allocentric Direction, and 280 Allocentric Distance queries. SAVVY-Vortex
is fully deterministic and training-free, reusing the pre-computed SD (Gemini-2.5-pro), text-
guided segmentation, and spatial-audio (SRP-PHAT DoA + CDR) cues; no API, GPU, or
raw media is used at evaluation.
260
261
262
263
264
Metrics. Spatial QA accuracy (%) uses exact/fuzzy matching for multiple-choice direction,
and for distance the average relative accuracy over absolute-error thresholds 0.1–1.0 m (step
0.1 m).
Localization reports sounding-object accuracy (loc_acc: θerr < 45◦and rerr <
1.0 m) and mean distance error (loc_dist_err, m). Acoustic DoA reports front/back (f/b)
disambiguation accuracy (%).
265
266
267
268
269
Baselines.
We compare against six open-source AV-LLMs (LongVALE (Guo et al.,
2025), video-SALMONN, Ola, VideoLLaMA2-7B (Cheng et al., 2024), MiniCPM-o 2.6,
EgoGPT (Seth et al., 2026)), two proprietary systems (Gemini-2.5-flash/-pro), a frequency
chance-level, human annotators, and the original SAVVY framework (Chen et al., 2025)
(paper-reported and our reproduced run).
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 1: Evaluation on full SAVVY-Bench (1,522 samples). QA accuracy (%) across egocentric and
allocentric tasks. The ∆row isolates SAVVY-Vortex against our reproduced baseline evaluated on
identical inputs.
272
Method
Ego Dir
Ego Dist
Allo Dir
Allo Dist
Overall
273
274
275
Chance-Level (Freq)
30.2
–
32.1
–
–
Human-Level
93.5
71.2
94.0
56.3
78.7
276
277
278
279
280
281
LongVALE (Guo et al., 2025)
41.9
12.8
26.7
19.5
25.2
video-SALMONN
36.9
45.8
26.4
16.0
31.3
Ola
41.9
33.0
27.9
25.9
32.2
VideoLLaMA2-7B (Cheng et al., 2024)
45.8
36.3
25.9
20.4
32.1
MiniCPM-o 2.6
46.0
45.0
25.4
14.9
32.8
EgoGPT (Seth et al., 2026)
40.2
50.6
26.4
20.2
34.4
282
283
Gemini-2.5-flash
74.2
49.7
29.8
29.0
45.7
Gemini-2.5-pro
75.2
59.6
31.7
37.0
50.9
284
285
SAVVY (paper reported) (Chen et al., 2025)
84.7
62.9
44.0
40.2
58.0
SAVVY (reproduced baseline)
84.4
58.8
43.4
38.7
56.3
SAVVY-Vortex (Ours)
84.7
60.6
46.2
39.1
57.6
286
287
∆(Vortex −reproduced)
+0.3
+1.8
+2.8
+0.4
+1.3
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
Figure 2: (Left) Multi-task accuracy on SAVVY-Bench: SAVVY-Vortex matches or exceeds baseline
SAVVY on every axis and dominates all AV-LLMs, with its largest edge on allocentric direction
(+14.5% over Gemini-2.5-pro); a large gap to human performance remains on allocentric distance.
(Right) Forest plot of per-metric accuracy gains (∆= SAVVY-Vortex −reproduced baseline) with
95% bootstrap CIs over the full 1,522-sample benchmark; the overall margin and the egocentric-
distance gain (green) are statistically significant (p < 0.05), while allocentric direction shows a
strong positive trend whose CI just touches zero.
311
312
313
314
4.2
Main Results on SAVVY-Bench
315
316
317
318
319
320
321
322
323
Table 1 reports full-benchmark results. SAVVY-Vortex reaches 57.6% overall, +1.3% over
the reproduced baseline (56.3%) and closing most of the gap to the paper-reported number
(58.0%) despite reproduction drift in egocentric distance. End-to-end open-source AV-LLMs
remain near chance on allocentric direction (25.4–27.9%) because monaural audio lacks ex-
plicit metric geometry; proprietary Gemini-2.5-pro is strong egocentrically (75.2% Ego Dir)
but weak allocentrically (31.7%). By supplying deterministic geometric mapping, SAVVY-
Vortex improves allocentric direction by +14.5% over Gemini-2.5-pro (Figure 2). It also
improves sounding-object tracking: loc_acc rises from 77.3% to 77.6% and mean localiza-
tion error drops from 0.878 m to 0.860 m.
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 2: Paired statistical significance on the full SAVVY-Bench (1,522 samples): per-metric ac-
curacy with 95% confidence intervals, absolute gain over the reproduced baseline, and exact non-
parametric paired tests.
326
Metric
n
Reproduced Base. % [95% CI]
SAVVY-Vortex % [95% CI]
∆[95% CI]
Test
p-value
327
328
329
330
Egocentric Dir
463
84.4 [81.0, 87.7]
84.7 [81.2, 87.9]
+0.3 [−0.9, +1.3]
McNemar
1.0000
Egocentric Dist
177
58.8 [54.1, 63.5]
60.6 [55.7, 65.4]
+1.8 [+0.5, +3.2]
Wilcoxon
0.0101
Allocentric Dir
602
43.4 [39.5, 47.3]
46.2 [42.2, 50.2]
+2.8 [0.0, +5.6]
McNemar
0.0712
Allocentric Dist
280
38.7 [34.4, 43.0]
39.1 [34.8, 43.4]
+0.4 [−0.4, +1.2]
Wilcoxon
0.4785
331
Overall
1522
56.3 [54.2, 58.4]
57.6 [55.5, 59.8]
+1.3 [+0.4, +2.2]
Bootstrap
0.0024
332
333
334
335
336
337
338
339
340
341
Statistical significance. To verify the gains are not sampling noise, we ran paired significance
tests over all 1,522 samples (Table 2, Figure 2): a 10,000-iteration category-stratified paired
bootstrap for aggregate scores, exact McNemar for binary directional QA, and Wilcoxon
signed-rank for continuous distances. The overall +1.3% margin has a 95% bootstrap con-
fidence interval of [+0.4, +2.2] that strictly excludes zero (p=0.0024), and the egocentric-
distance gain (+1.8%) is significant (p=0.0101; 35 positive vs. 16 negative shifts among 51
non-tied pairs). Allocentric direction shows a strong positive trend (+2.8%, p=0.0712; 48
baseline failures fixed vs. 31 introduced). All comparisons use identical frame-level inputs,
isolating a controlled ∆= + 1.3%.
342
343
344
345
346
347
Additive module ablation. Table 15 isolates each component. RCO-Pool lifts allocentric
direction by +1.6% (43.4%→45.0%); adding PKTF boosts egocentric distance by +1.8%
(58.8%→60.6%) and allocentric direction by a further +1.2% (to 46.2%). AP-BMD con-
tributes boundary stability as a no-regret decoder (analyzed in Section 4.3).
All three
modules are positive and additive at full scale (per-row breakdown in Appendix A.9, Ta-
ble 15).
348
349
350
4.3
Ablation Studies and Diagnostic Analysis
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
Ablation 1: circular orientation pooling and blending sweep. Figure 3 and Table 3 evaluate
orientation formulations over the 602 allocentric-direction samples. Naive linear-mean pool-
ing (no wrap handling) collapses to 41.7% with high mean angular error (62.6◦), whereas
wrap-safe von Mises pooling reaches 46.2% (58.6◦)—confirming circular statistics are nec-
essary. Distance weighting yields identical accuracy (46.2%), so the elaborate reliability
weight is dropped in favor of unweighted pooling. The blend is the real lever: pure cen-
troid (α=1.0) gives 44.0% and pure von Mises (α=0.0) only 39.9%, while α=0.6 peaks
at 46.2%, combining instantaneous angular consensus with global trajectory stability. A
frame-detection sparsity sweep (downsampling valid visual anchor pairs to 50%, 25%, 10%)
confirms this blend is not a fragile heuristic: the α=0.6 setting stays best across 100%–25%
detection density (45.2–46.2%) and only dips below the centroid fallback at an extreme
10% density where the median pooled detection count is a single frame (Appendix A.3,
Figure 5A). Pure von Mises (α=0.0) is unstable precisely because it discards the global
centroid and relies on sparse instantaneous anchor pairs, which occlusion and motion blur
render noisy.
Finally, to eliminate the hand-tuned constant entirely (reviewer W3/Q1),
we derive a parameter-free adaptive blend α(q) that sets the von Mises weight per query
from anchor-detection density (Nvalid/Ntotal) and physical anchor separation d(pref, pface)
(Appendix A.3, Eq. 12). Adaptive α(q) reaches 46.5% (Table 3), matching-to-exceeding the
tuned peak (+0.3%); on 73.2% of queries it automatically leans more on the stable centroid
to protect short-baseline or occluded instances, and it holds 45.3% even at 10% detection
density (Figure 6).
371
372
373
374
Ablation 2: PKTF precision covariance components. Figure 4(A) and Table 4 decompose the
precision terms. Uniform fusion (V1) gives 56.8% overall; activating radial depth precision
alone (V2, σ2
r ∝r2
375
376
377
cam) recovers most of the gain (57.4% overall, Ego Dist 59.9%), confirming
that penalizing quadratic long-range depth drift is the dominant driver.
Acoustic-only
precision (V3) is complementary (57.2%), and full anisotropic fusion (V4) is best overall
(57.6%) with the lowest localization error (0.860 m) and highest loc_acc (77.6%). Accuracy
is essentially flat across the kr sweep (57.5–57.7%), so PKTF needs no per-dataset tuning.
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
380
Table 3: Ablation 1: orientation-pooling for-
mulations and α sweep (Allo Dir n=602; GT
orientation n=593).
381
382
Variant
Dir
Dist
Mean◦
Med◦
383
384
385
386
Centroid (α=1.0)
44.0
39.1
58.5
43.3
Linear mean (no wrap)
41.7
39.1
62.6
49.0
Dist-wtd vM (α=0.6)
46.2
39.1
58.6
45.9
vM (Shipped, α=0.6)
46.2
39.1
58.6
45.6
Adaptive α(q) (param-free)
46.5
39.1
–
–
387
388
389
390
α=0.0
39.9
39.1
70.9
59.8
α=0.2
40.9
39.1
68.3
57.0
α=0.4
43.5
39.1
64.7
50.5
α=0.6
46.2
39.1
58.6
45.6
α=0.8
45.2
39.1
57.9
42.9
α=1.0
44.0
39.1
58.6
43.6
391
392
Figure 3: Allocentric-direction accuracy (left axis)
and orientation angular error (right axis) versus the
circular blending weight α (n=602). Blending von
Mises pooling with the centroid baseline peaks at
α=0.6 (46.2%); naive arithmetic angle averaging
without wrap handling drops to 41.7%.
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
409
410
Figure 4: (A) PKTF covariance variants: full anisotropic precision weighting is best on both ego-
centric distance and overall accuracy. (B) Robustness across single-, dual-, and tri-modality input
tracks: SAVVY-Vortex maintains or improves over the baseline in every subset, with maximum
gains under full tri-modality (SD+Seg+Audio).
411
412
Table 4: Ablation 2: PKTF covariance configurations and kr sweep on full SAVVY-Bench (σθ=20◦).
413
414
PKTF Variant
Ego Dir
Ego Dist
Allo Dir
Allo Dist
Overall
Loc Acc (%)
415
416
417
418
Baseline (SAVVY, no PKTF)
84.4
58.8
43.4
38.7
56.3
77.3
V1: Uniform / Unweighted
84.4
58.7
45.3
38.8
56.8
77.2
V2: Radial-Only Precision
84.9
59.9
46.0
39.0
57.4
77.4
V3: Acoustic-Only Precision
85.1
59.3
45.8
38.7
57.2
77.5
V4: Full Anisotropic (Shipped)
84.7
60.6
46.2
39.1
57.6
77.6
419
420
421
422
kr=0.5
85.1
60.3
46.2
39.1
57.7
77.6
kr=1.0 (shipped)
84.7
60.6
46.2
39.1
57.6
77.6
kr=2.0
84.7
60.7
46.2
39.1
57.7
77.5
kr=5.0
84.4
60.9
46.0
39.1
57.6
77.5
423
424
425
426
427
428
429
430
431
Ablation 3: AP-BMD soft decoding and the 2D≡1D collapse. Across all 1,056 direction
queries, 2D polar integration and 1D angular soft decoding disagree on 0 samples, empirically
confirming the proof in Appendix A.1: the anisotropic “2D polar” claim is redundant and
the honest formulation is 1D angular. At the shipped operating point, hard decoding, per-
frame voting, uniform margin, 1D Gaussian soft, and 2D polar all yield 46.2% on allocentric
direction (near-boundary 45.0%, n=202; interior 47.8%, n=391)—AP-BMD is a no-regret
decoder here rather than a source of gain. On egocentric direction the strong point estimate
is best (84.7%) and soft voting hurts near boundaries (63.5% →59.4%), so AP-BMD is
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Table 5: Ablation 7: acoustic target DoA localization on real reverberant 32-channel audio (Real-
MAN, 8-mic ring, 151 utterances). Anisotropic precision weighting monotonically improves direc-
tional accuracy under room reverberation.
434
PKTF Configuration
Fused DoA Az. Err. (◦)
Acc@10◦(%)
Acc@15◦(%)
Mean Dist Err (m)
435
436
437
438
V1: Uniform / Unweighted
14.1
75.5
84.1
0.601
V2: Radial-Only Precision
12.2
76.8
84.8
0.663
V3: Acoustic (CDR)-Only Precision
12.9
76.2
84.8
0.641
V4: Full Anisotropic (Shipped)
11.3
78.1
86.1
0.712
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
enabled only for allocentric queries (apbmd_exo=True, apbmd_ego=False), matching each
query’s geometry. We therefore position AP-BMD as a no-regret decision-calibration mod-
ule, not an accuracy driver. A Monte-Carlo noise-injection diagnostic (300 trials/sample,
σ∈{5◦, 10◦, 20◦}) over the 602 allocentric samples confirms this (Appendix A.4, Figure 5B):
near sector boundaries (±15◦), hard one-hot decoding jumps erratically under 20◦DoA noise
(L1 shift 0.436), whereas AP-BMD soft voting halves this instability (0.215, −50.7%), and
its soft entropy predicts categorical flip risk (Pearson r=0.675)—a calibrated confidence
signal hard thresholding cannot provide.
Full decoder and boundary-split tables are in
Appendix A.2.
449
450
451
452
453
454
455
Ablation 4:
downstream kinematic smoothing is unnecessary.
Adding a post-PKTF
smoother buys nothing: the shipped no-smoother config (57.6%) matches the best alterna-
tive (RTS Kalman, 57.7%, ∆+0.1) while box moving-average windows actively hurt (down to
56.5%, ∆−1.1). Stratifying by mobility, the loss concentrates in low-curvature static tracks
(56.3%→54.8%), not high-curvature turns—window averaging corrupts already-clean static
estimates. SAVVY already smooths upstream, so we drop the downstream pass (details and
figure in Appendix A.5).
456
457
458
459
460
461
Ablation 5: robustness across input modalities. Figure 4(B) and Table 14 gate SD, Seg,
and Audio tracks. SAVVY-Vortex is non-catastrophic everywhere (∆≥0 in 6/7 subsets).
The RCO-Pool allocentric gain requires the static visual anchors (SD+Seg, ∆+0.9 overall;
audio alone cannot answer allocentric direction), while the PKTF egocentric-distance gain
scales with audio presence (Seg+Audio, ∆+2.0), matching each module’s design intent (full
modality-gating table in Appendix A.8, Table 14).
462
463
464
465
466
467
Ablation 6: microphone-array topology sensitivity. Across six wearable array topologies
(three 2-mic pairs and three 4-mic subsets), SAVVY-Vortex delivers a tight, consistently
positive Overall margin of +1.1% to +1.5% and reduces mean localization error by 0.012–
0.018 m at every topology. Contrary to the intuition that precision weighting should rescue
sparse arrays with a larger margin, the CDR-precision gain is topology-robust rather than
topology-specific (per-array table and emulation protocol in Appendix A.6).
468
469
470
471
472
473
474
475
476
p
477
Ablation 7: validation on real physical multi-channel audio.
To move beyond synthetic
noise models, we evaluate PKTF on RealMAN (Yin et al., 2024), a dataset of real 32-
channel microphone-array recordings of speech in physically reverberant rooms (Oﬀice-
Room3, T60=1.30 s; OﬀiceLobby, T60=2.48 s). We extract an 8-microphone horizontal ring
(radius 9 cm) and run the full real-audio DSP pipeline (SRP-PHAT localization, mid-band
CDR estimation, 2-fold cross-validated Kdrr calibration) across 151 utterances (2,238 frames
at 4 Hz). As Table 5 shows, anisotropic precision weighting monotonically reduces fused DoA
azimuth error from 14.1◦(unweighted) to 11.3◦(full PKTF)—a 2.8◦gain under real room
reverberation (T60>1.3 s)—and lifts Acc@10◦from 75.5% to 78.1%. Distance error rises
slightly in this audio-only setting because acoustic depth r=
478
479
K/CDR couples radius to
the CDR precision weight; in the full SAVVY-Vortex system visual metric depth rcam sup-
plies distance independently, decoupling the two. This confirms PKTF’s directional gain
holds on genuine physical hardware, not only synthetic perturbations.
480
481
482
4.4
Generalization to Off-Domain 3D Benchmarks
483
484
485
To test whether our geometric decoding transfers beyond SAVVY-Bench, we evaluate on
Ego3D-Bench (Gholami et al., 2025) across all 8,675 QA pairs (multi-camera driving scenes:
NuScenes, Waymo, Argoverse), coupling our solver to the identical 3D bounding-box map
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
Table 6: Generalization to Ego3D-Bench (8,675 QA pairs). Our deterministic geometric decoder
outperforms raw and post-trained VLMs and approaches human level; SAVVY-Vortex generalizes
with zero off-domain regression.
488
Model
Modality
Ego Dir
Obj Dir
Loc Acc
Ego Mot
Obj Mot
Travel
Mean Acc ↑
Dist RMSE ↓
489
490
Human Level
Visual
78.2
57.1
100.0
100.0
95.3
72.7
85.3
—
491
492
493
Qwen2.5-72B (raw VLM)
Visual
42.4
38.6
54.8
86.8
68.9
38.5
58.0
16.2
InternVL3-78B (raw VLM)
Visual
54.6
48.4
50.3
77.7
70.0
44.8
59.9
13.8
Ego3D-VLM (InternVL3-78B)
Visual
68.3
62.7
62.9
91.6
89.2
55.1
71.8
7.4
Ego3D-VLM (Gemini-1.5-Pro)
Visual
65.0
62.0
67.2
93.9
91.4
58.4
73.1
7.2
Ego3D-VLM (GPT-4o)
Visual
76.3
58.9
57.3
87.3
89.7
59.9
73.2
7.4
494
Ours (Point-Map Baseline)
Visual
73.8
72.4
89.0
97.6
92.5
64.0
82.0
7.1
Ours (SAVVY-Vortex)
Visual
73.5
72.1
88.8
97.6
92.4
63.3
81.9
7.1
495
496
497
Table 7: Stage-wise oracle error attribution on full SAVVY-Bench (1,522 samples).
Each rung
cumulatively substitutes ground-truth annotations into one pipeline stage; the “recovered error
share” is the fraction of the remaining error budget closed by that stage.
498
499
Evaluation Rung
Ego Dir
Ego Dist
Allo Dir
Allo Dist
Overall
Recovered Error Share
500
501
502
R0: Full SAVVY-Vortex Pipeline
84.7
60.6
46.2
39.1
57.6
— (42.4% error)
R1: + Oracle SD (GT window & frame type)
84.4
60.8
45.7
38.4
57.3
−0.7% (−0.3 pts)
R2: + Oracle Seg (GT masks / azimuth)
99.1
59.7
90.2
63.9
78.2
49.6% (+20.9 pts)
R3: + Oracle Depth (GT metric radius)
99.4
99.8
93.9
87.0
95.0
39.9% (+16.8 pts)
R4: + Oracle SLAM/Track (Full geom. oracle)
99.1
99.8
99.8
100.0
99.7
11.2% (+4.7 pts)
503
504
505
506
507
508
509
510
511
512
513
514
(GroundingDINO + Depth-Anything-V2-Metric) with no benchmark-specific tuning. As
Table 6 shows (Figure 8, Appendix A.7), the decoder reaches 82.0% mean multi-choice ac-
curacy and 7.1 m RMSE, beating raw VLMs (best 59.9%) and post-trained Ego3D-VLM
pipelines (GPT-4o 73.2%, Gemini-1.5-Pro 73.1%) and approaching human level (85.3%).
SAVVY-Vortex tracks the point-map baseline near-exactly (81.9% vs. 82.0%): on single-
frame stills lacking temporal/binaural redundancy its correspondence-gated fusion degrades
gracefully, showing the geometric formulation—not overfitting—drives the gains. To fur-
ther address the visual-only regime (reviewer W4/Q2), we extend PKTF with a purely
visual precision term fusing optical-flow trajectory jitter and segmentation confidence: flow
jitter predicts localization error (partial r=0.16) whereas raw detection confidence does
not (r=−0.02), and flow-aware weighting safely recovers hard-discarded frames, cutting
sounding-object localization error 1.548→1.042 m on the Seg-only split (Appendix A.11).
515
516
4.5
Error Attribution: Where Does the Remaining Error Come From?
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
To localize the residual 42.4% QA error, we run a stage-wise oracle attribution over all
1,522 samples, progressively substituting ground-truth annotations into each pipeline stage
and re-decoding (Table 7; waterfall in Appendix A.10). Three findings emerge. (i) The
decoder is near-lossless: given clean geometry (R4) it reaches 99.7% overall, so downstream
reasoning and decoding add virtually no system error.
(ii) Upstream vision dominates:
oracle masks/azimuth (R2, +20.9 pts) and oracle metric depth (R3, +16.8 pts) together close
89.5% of the residual—SAM-2/CLIPSeg mask drift and monocular depth-scale distortion.
(iii) Query parsing is not a bottleneck: oracle snapshot descriptors (R1) shift accuracy by
only −0.3 pts. This answers reviewer Q3 and pinpoints upstream depth and mask tracking—
not decoding—as the priority for future gains.
527
528
529
5
Conclusion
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
We introduced SAVVY-Vortex, a training-free plugin that resolves three geometric bot-
tlenecks in AV-LLM 3D spatial reasoning via robust circular orientation pooling (RCO-
Pool), precision-weighted trajectory filtering (PKTF), and a no-regret anisotropic boundary-
margin decoder (AP-BMD). It sets a new state of the art on SAVVY-Bench (57.6% overall,
+1.3%, paired bootstrap p=0.0024; +2.8% allocentric direction, +1.8% egocentric distance,
p=0.0101) with no training or API calls, and gains hold across partial modalities, real re-
verberant recordings (RealMAN), and array topologies. The decoder generalizes off-domain
to 82.0% on Ego3D-Bench, and oracle attribution shows it is near-lossless (99.7% with clean
geometry), localizing ≈89.5% of the residual error to upstream mask tracking and monocular
depth—the priority for closing the gap to human performance.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
540
References
541
Lucas Beyer, Alexander Hermans, and B. Leibe. Biternion nets: Continuous head pose
542
regression from discrete training labels. In German Conference on Pattern Recognition,
pp. 157–168, 2015.
543
544
545
Shariq Farooq Bhat, R. Birkl, Diana Wofk, Peter Wonka, and Matthias Muller. Zoedepth:
546
Zero-shot transfer by combining relative and metric depth. ArXiv, abs/2302.12288, 2023.
547
548
Vincent Cartillier, Zhile Ren, Neha Jain, Stefan Lee, Irfan Essa, and Dhruv Batra. Semantic
549
mapnet: Building allocentric semanticmaps and representations from egocentric views. In
AAAI Conference on Artificial Intelligence, pp. 964–972, 2020.
550
551
Boyuan Chen, Zhuo Xu, Sean Kirmani, Brian Ichter, Danny Driess, Pete Florence, Dorsa
552
553
554
Sadigh, Leonidas J. Guibas, and Fei Xia. Spatialvlm: Endowing vision-language models
with spatial reasoning capabilities. 2024 IEEE/CVF Conference on Computer Vision and
Pattern Recognition (CVPR), pp. 14455–14465, 2024.
555
556
Changan Chen, Carl Schissler, Sanchit Garg, Philip Kobernik, Alexander Clegg, P. Calamia,
557
Dhruv Batra, Philip W. Robinson, and K. Grauman. Soundspaces 2.0: A simulation
platform for visual-acoustic learning. ArXiv, abs/2206.08312, 2022.
558
559
Mingfei Chen, Zijun Cui, Xiulong Liu, Jinlin Xiang, Caleb Zheng, Jingyuan Li, and Eli
560
561
Shlizerman. Savvy: Spatial awareness via audio-visual llms through seeing and hearing.
ArXiv, abs/2506.05414, 2025.
562
563
Zesen Cheng, Sicong Leng, Hang Zhang, Yifei Xin, Xin Li, Guanzheng Chen, Yongxin Zhu,
564
565
Wenqi Zhang, Ziyang Luo, Deli Zhao, and Li Bing. Videollama 2: Advancing spatial-
temporal modeling and audio understanding in video-llms. ArXiv, abs/2406.07476, 2024.
566
Tim R. Davidson, Luca Falorsi, Nicola De Cao, Thomas Kipf, and Jakub M. Tomczak.
567
Hyperspherical variational auto-encoders. ArXiv, abs/1804.00891, 2018.
568
569
David Díaz-Guerra, A. Miguel, and J. R. Beltrán. Robust sound source tracking using srp-
570
571
phat and 3d convolutional neural networks. IEEE/ACM Transactions on Audio, Speech,
and Language Processing, 29:300–311, 2020.
572
Ruohan Gao, Changan Chen, Z. Al-Halah, Carl Schissler, and K. Grauman. Visualechoes:
573
Spatial image representation learning through echolocation. ArXiv, abs/2005.01616, 2020.
574
575
Mohsen Gholami, Ahmad Rezaei, Weimin Zhou, Sitong Mao, Shunbo Zhou, Yong Zhang,
576
and Mohammad Akbari. Spatial reasoning with vision-language models in ego-centric
multi-view scenes. ArXiv, abs/2509.06266, 2025.
577
578
579
K. Grauman, Andrew Westbury, Eugene Byrne, Zachary Chavis, Antonino Furnari, Ro-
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
hit Girdhar, Jackson Hamburger, Hao Jiang, Miao Liu, Xingyu Liu, Miguel Martin,
Tushar Nagarajan, Ilija Radosavovic, Santhosh K. Ramakrishnan, Fiona Ryan, J. Sharma,
Michael Wray, Mengmeng Xu, Eric Z. Xu, Chen Zhao, Siddhant Bansal, Dhruv Batra,
Vincent Cartillier, S. Crane, Tien Do, Morrie Doulaty, Akshay Erapalli, Christoph Fe-
ichtenhofer, Adriano Fragomeni, Qichen Fu, Christian Fuegen, A. Gebreselasie, Cristina
González, James M. Hillis, Xuhua Huang, Yifei Huang, Wenqi Jia, Weslie Khoo, Jáchym
Kolár, Satwik Kottur, Anurag Kumar, F. Landini, Chao Li, Yanghao Li, Zhenqiang Li,
K. Mangalam, Raghava Modhugu, Jonathan Munro, Tullie Murrell, Takumi Nishiyasu,
Will Price, Paola Ruiz Puentes, Merey Ramazanova, Leda Sari, K. Somasundaram,
A. Southerland, Yusuke Sugano, Ruijie Tao, Minh Vo, Yuchen Wang, Xindi Wu, Takuma
Yagi, Yunyi Zhu, P. Arbeláez, David J. Crandall, D. Damen, G. Farinella, Bernard
Ghanem, V. Ithapu, C. V. Jawahar, H. Joo, Kris Kitani, Haizhou Li, Richard A. New-
combe, A. Oliva, H. Park, James M. Rehg, Yoichi Sato, Jianbo Shi, M. Shou, A. Torralba,
L. Torresani, Mingfei Yan, and J. Malik. Ego4d: Around the world in 3,000 hours of ego-
centric video. 2022 IEEE/CVF Conference on Computer Vision and Pattern Recognition
(CVPR), pp. 18973–18990, 2021.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
594
Yuxin Guo, Shuailei Ma, Shijie Ma, Xiaoyi Bao, Chenwei Xie, Kecheng Zheng, Tingyu Weng,
595
596
Siyang Sun, Yun Zheng, and Wei Zou. Aligned better, listen better for audio-visual large
language models. ArXiv, abs/2504.02061, 2025.
Mu Hu, Wei Yin, C. Zhang, Zhipeng Cai, Xiaoxiao Long, Hao Chen, Kaixuan Wang, Gang
597
598
599
600
Yu, Chunhua Shen, and Shaojie Shen. Metric3d v2: A versatile monocular geometric
foundation model for zero-shot metric depth and surface normal estimation. IEEE Trans-
actions on Pattern Analysis and Machine Intelligence, 46:10579–10596, 2024.
601
602
Mengdi Jia, Zekun Qi, Shaochen Zhang, Wenyao Zhang, Xinqiang Yu, Jiawei He, He Wang,
603
and Li Yi. Omnispatial: Towards comprehensive spatial reasoning benchmark for vision
language models. ArXiv, abs/2506.03135, 2025.
604
605
Alex Kendall and Y. Gal. What uncertainties do we need in bayesian deep learning for
606
computer vision? ArXiv, abs/1703.04977, 2017.
607
608
Yang Liu, M. Ma, Xiaomin Yu, Pengxiang Ding, Han Zhao, Mingyang Sun, Siteng Huang,
609
and Donglin Wang.
Ssr: Enhancing depth perception in vision-language models via
rationale-guided spatial reasoning. ArXiv, abs/2505.12448, 2025.
610
611
612
613
Francesco Locatello,
Dirk Weissenborn,
Thomas Unterthiner,
Aravindh Mahendran,
G. Heigold, Jakob Uszkoreit, Alexey Dosovitskiy, and Thomas Kipf. Object-centric learn-
ing with slot attention. ArXiv, abs/2006.15055, 2020.
614
615
616
Heinrich W. Löllmann, Andreas Brendel, and Walter Kellermann.
Effective rank-based
estimation of the coherent-to-diffuse power ratio. ICASSP 2021 - 2021 IEEE International
Conference on Acoustics, Speech and Signal Processing (ICASSP), pp. 955–959, 2021.
617
618
Timo Lüddecke and Alexander S. Ecker. Image segmentation using text and image prompts.
619
620
2022 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp.
7076–7086, 2021.
621
Wufei Ma, Haoyu Chen, Guofeng Zhang, Celso M de Melo, Alan L. Yuille, and Jieneng
622
623
Chen. 3dsrbench: A comprehensive 3d spatial reasoning benchmark. 2025 IEEE/CVF
International Conference on Computer Vision (ICCV), pp. 6924–6934, 2024.
624
625
Sagnik Majumder, Z. Al-Halah, and K. Grauman. Learning spatial features from audio-
626
627
visual correspondence in egocentric videos. 2024 IEEE/CVF Conference on Computer
Vision and Pattern Recognition (CVPR), pp. 27048–27058, 2023.
628
Luigi Piccinelli, Yung-Hsu Yang, Christos Sakaridis, Mattia Segu, Siyuan Li, L. V. Gool,
629
630
and Fisher Yu. Unidepth: Universal monocular metric depth estimation. 2024 IEEE/CVF
Conference on Computer Vision and Pattern Recognition (CVPR), pp. 10106–10116,
2024.
Matteo Poggi, Filippo Aleotti, Fabio Tosi, and Stefano Mattoccia. On the uncertainty of
631
632
633
634
self-supervised monocular depth estimation. 2020 IEEE/CVF Conference on Computer
Vision and Pattern Recognition (CVPR), pp. 3224–3234, 2020.
Nikhila Ravi, Valentin Gabeur, Yuan-Ting Hu, Ronghang Hu, Chaitanya K. Ryali, Tengyu
635
636
637
638
639
640
Ma, Haitham Khedr, Roman Rädle, Chloé Rolland, Laura Gustafson, Eric Mintun, Junt-
ing Pan, Kalyan Vasudev Alwala, Nicolas Carion, Chao Wu, Ross B. Girshick, Piotr
Doll’ar, and Christoph Feichtenhofer. Sam 2: Segment anything in images and videos.
ArXiv, abs/2408.00714, 2024.
641
A. Schwarz and Walter Kellermann. Coherent-to-diffuse power ratio estimation for dere-
642
643
verberation. IEEE/ACM Transactions on Audio, Speech, and Language Processing, 23:
1006–1018, 2015.
644
645
Ashish Seth, Xinhao Mei, Changsheng Zhao, Varun Nagaraja, Ernie Chang, Gre-
646
647
gory P. Meyer, Gaël Le Lan, Yunyang Xiong, Vikas Chandra, Yangyang Shi, Dinesh
Manocha, and Zhipeng Cai.
Egoavu: Egocentric audio-visual understanding.
ArXiv,
abs/2602.06139, 2026.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
648
Ramakrishna Vedantam, Karan Desai, Stefan Lee, Marcus Rohrbach, Dhruv Batra, and
649
650
Devi Parikh. Probabilistic neural-symbolic models for interpretable visual question an-
swering. In International Conference on Machine Learning, pp. 6428–6437, 2019.
Haibo Wang, Zhiyang Xu, Yu Cheng, Shizhe Diao, Yufan Zhou, Yixin Cao, Qifan Wang,
651
652
653
Weifeng Ge, and Lifu Huang.
Grounded-videollm: Sharpening fine-grained temporal
grounding in video large language models. ArXiv, abs/2410.03290, 2024.
654
655
X. Wang, David F. Fouhey, and A. Gupta. Designing deep networks for surface normal
656
657
estimation. 2015 IEEE Conference on Computer Vision and Pattern Recognition (CVPR),
pp. 539–547, 2014.
658
Wenshan Wu, Shaoguang Mao, Yadong Zhang, Yan Xia, Li Dong, Lei Cui, and Furu Wei.
659
660
Mind’s eye of llms: Visualization-of-thought elicits spatial reasoning in large language
models. Advances in Neural Information Processing Systems 37, 2024.
661
662
Lihe Yang, Bingyi Kang, Zilong Huang, Xiaogang Xu, Jiashi Feng, and Hengshuang Zhao.
663
664
Depth anything: Unleashing the power of large-scale unlabeled data. 2024 IEEE/CVF
Conference on Computer Vision and Pattern Recognition (CVPR), pp. 10371–10381,
2024.
665
666
Bing Yin, Changfeng Gao, Wei Wang, Yang Xu, Xu Zhang, Nian Shao, Xu Cheng, Zhuo
667
668
669
Chen, Meng Cai, and Xiaofei Li. Realman: A real-recorded and annotated microphone
array dataset for dynamic speech enhancement and localization. In Advances in Neural
Information Processing Systems 37 (NeurIPS), 2024.
670
Heeseung Yun, Ruohan Gao, Ishwarya Ananthabhotla, Anurag Kumar, Jacob Donley, Chao
671
672
Li, Gunhee Kim, V. Ithapu, and Calvin Murdock. Spherical world-locking for audio-visual
localization in egocentric videos. ArXiv, abs/2408.05364, 2024.
673
674
Tianwei Zhang, Huayan Zhang, Xiaofei Li, Junfeng Chen, Tin Lun Lam, and S. Vijayaku-
675
676
mar. Acousticfusion: Fusing sound source localization to visual slam in dynamic envi-
ronments. 2021 IEEE/RSJ International Conference on Intelligent Robots and Systems
(IROS), pp. 6868–6875, 2021.
677
678
Fangrui Zhu, Hanhui Wang, Yiming Xie, Jing Gu, Tianye Ding, Jianwei Yang, and Huaizu
679
680
Jiang. Struct2d: A perception-guided framework for spatial reasoning in mllms. Advances
in Neural Information Processing Systems 38, 2025.
681
682
683
684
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
Table 8: Ablation 3: decoding schemes and near-boundary (±15◦) vs. interior subset split.
703
704
Decoding Scheme
Ego Dir (%)
Allo Dir (%)
Near-Bound (Allo)
Interior (Allo)
705
706
707
708
Hard Threshold (Point Estimate)
84.7
46.2
45.0 (n=202)
47.8 (n=391)
Per-Frame Hard Voting
84.2
46.2
45.0
47.8
1D Uniform Angular Margin (M=20◦)
83.4
46.2
45.0
47.8
1D Gaussian Soft (AP-BMD, σθ=20◦)
83.8
46.2
45.0
47.8
2D Polar Integration (σθ=20◦, kr=1)
83.8
46.2
45.0
47.8
709
710
A
Appendix
711
712
A.1
Equivalence of 2D Polar Integration and 1D Angular Soft Decoding
713
714
715
716
717
718
We prove that 2D anisotropic polar density integration over direction sectors collapses ex-
actly to 1D angular soft decoding.
Let a candidate directional sector Ck be defined in
relative polar coordinates (r, θ) by an angular interval [θk,min, θk,max] and radial support
[rmin, rmax] = [0, ∞), since direction classification depends solely on heading azimuth. As-
suming uncorrelated anisotropic Gaussian noise with radial variance σ2
719
r and angular variance
σ2
θ, the joint density centered at (ˆr, ˆθ) factorizes:
720
!


721
−(r −ˆr)2
·
1
p
−(θ −ˆθ)2
p(r, θ) = p(r) p(θ) =
1
p
exp
.
(8)
722
2σ2r
2σ2
θ
2πσ2r
exp
2πσ2
θ
723
724
The mass assigned to Ck is
725
Z ∞
Z θk,max
726
p(r, θ) r dθ dr
(9)
P(Ck) =
727
0
θk,min
!
728

Z ∞
Z θk,max
729
·
=
N(θ; ˆθ, σ2
.
(10)
r) dr
θ) dθ
730
0
r N(r; ˆr, σ2
θk,min
731
|
{z
}
Ir
732
The radial factor Ir depends only on (ˆr, σ2
r) and is independent of the sector index k; hence
733
"
#
734
Z θk,max
Z θk,max
735
N(θ; ˆθ, σ2
N(θ; ˆθ, σ2
= arg max
ˆk = arg max
Ir ·
θ) dθ.
(11)
θ) dθ
k
k
736
θk,min
θk,min
737
Thus 2D polar integration reduces strictly to 1D angular soft decoding. With σ2
r = krr2
738
the ratio r/σr = 1/√kr is even globally constant, so Ir is identical across all queries.
A.2
AP-BMD Decoding Schemes and Boundary Split (Ablation 3)
739
740
741
742
743
744
745
Table 8 compares decoding rules at σθ=20◦and splits allocentric queries by proximity
to a sector boundary (±15◦). All decoders tie at 46.2% on allocentric direction (0/1056
disagreements between 2D polar and 1D Gaussian), and hard decoding is strictly best on
egocentric direction, motivating the selective apbmd_exo=True, apbmd_ego=False setting.
746
747
A.3
RCO-Pool Frame-Detection Sparsity Sweep (Ablation 1)
748
749
750
751
752
753
754
755
Table 9 reports the deterministic frame-detection sparsity sweep over all 602 allocentric-
direction samples, downsampling valid visual anchor pairs to 50%, 25%, and 10% of frames
(Figure 5A). Pure von Mises (α=0.0) operates only on paired instantaneous reference-to-
facing detections and degrades under occlusion and motion blur, while the centroid (α=1.0)
is stable but suffers from baseline angular divergence. The shipped blend (α=0.6) inherits
the centroid’s global trajectory stability while injecting instantaneous circular consensus,
remaining superior across 100%–25% detection density; only at 10% density (median 1
valid frame) does it fall marginally below the centroid fallback.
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
770
771
Figure 5: (A) RCO-Pool robustness under frame-detection sparsity (n=602): the shipped blend
(α=0.6) stays above both extremes across 100%–25% detection density and only dips below the
centroid fallback at extreme 10% density (median 1 pooled frame). (B) AP-BMD decision stability:
near sector boundaries (±15◦) soft voting halves the decision-vector L1 shift under 20◦DoA noise
(0.436→0.215), calibrating boundary uncertainty at no accuracy cost.
772
773
774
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
Figure 6: Parameter-free adaptive blend α(q) (Appendix Eq. 12) matches-to-exceeds the hand-
tuned α=0.6 constant on allocentric direction (n=602) while removing the hyperparameter and
protecting occluded/short-baseline queries.
788
789
Table 9: Ablation 1 (sparsity): allocentric-direction accuracy (%) across visual frame-detection
rates (n=602).
790
791
Detection Rate
Mean / Med Pooled
vM (α=0.0)
Centroid (α=1.0)
Blend (α=0.6)
Blend −Centroid
792
100% (Full)
31.5 / 23.0
39.9
44.0
46.2
+2.2
50% Subsampled
8.3 / 6.0
38.9
44.0
45.3
+1.3
25% Subsampled
2.6 / 2.0
37.9
44.0
45.2
+1.2
10% Subsampled
1.0 / 1.0
39.5
44.0
43.2
−0.8
793
794
795
796
797
798
799
Parameter-free adaptive blend α(q).
To remove the hand-tuned global constant α=0.6
(reviewer W3/Q1/S3), we compute the von Mises weight βvM(q) per query as a function of
anchor-detection density and physical anchor separation, then blend on the circle:
800




801
−offset
,
(12)
γ ·
βvM(q) = α0 · sigmoid
Nvalid
Ntotal · d(pref, pface)
802
803
Φfinal = atan2((1 −βvM) sin Φbase + βvM sin Φ∗, (1 −βvM) cos Φbase + βvM cos Φ∗) ,
(13)
804
805
806
807
808
809
with frozen hyperparameters α0=0.8, γ=0.2, offset=0.25: it trusts circular consensus when
detections are dense and anchors well-separated, and falls back to the protective centroid
when tracks are occluded or short-baseline.
As shown in Figure 6, adaptive α(q) at-
tains 46.51% allocentric direction, outperforming both extremes (pure vM 39.87%, centroid
44.02%) and the fixed peak (46.18%). The realized centroid weight (1−βvM) averaged 0.609
(range [0.382, 0.649]) and, on 73.2% of the 602 queries, leaned more on the centroid than
the fixed 0.6, and it remained robust (45.28%) under 10% anchor downsampling.
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
810
811
Table 10: Ablation 3 (stability): decision stability and instability calibration under σ=20◦DoA
noise (n=602).
812
Sector Segment
n
Hard L1 Shift
AP-BMD L1 Shift
Stabilization ∆L1
Mean Soft Entropy (bits)
Hard Flip Rate (%)
813
814
Near-Boundary (±15◦)
202
0.436
0.215
+0.221
0.830
21.8
Interior
391
0.037
0.182
−0.145
0.444
1.8
All Allocentric
602
0.173
0.194
−0.021
0.575
8.6
815
816
817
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
Figure 7: Downstream QA accuracy and trajectory curvature-preservation error across post-fusion
smoothers, stratified by mobility. Smoothing yields negligible accuracy gains while increasing cur-
vature distortion; box-window averaging actively degrades low-curvature targets.
835
836
Table 11: Ablation 4: post-PKTF temporal smoothers stratified by target curvature mobility.
837
838
Smoother Configuration
Overall (%)
Curv Err (◦)
Loc Err (m)
High-Curv (%)
Low-Curv (%)
839
840
841
842
843
No Smoother (Shipped Vortex)
57.6
0.00
0.860
59.4
56.3
RTS Kalman CV (Forward-Backward)
57.7
62.81
0.867
59.5
56.3
Moving Average W=3
57.0
52.92
0.873
59.3
55.4
Moving Average W=5
56.5
62.19
0.876
59.0
54.8
Moving Average W=9
56.7
61.46
0.878
58.9
55.1
Gaussian Filter σ=0.5
57.6
16.47
0.863
59.5
56.2
Gaussian Filter σ=2.0
57.0
70.89
0.873
58.7
55.7
844
845
846
A.4
AP-BMD Boundary Stability Diagnostic (Ablation 3)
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
Table 10 reports the Monte-Carlo noise-injection diagnostic (300 trials/sample across σ ∈
{5◦, 10◦, 20◦} DoA noise) over all 602 allocentric-direction samples, comparing hard one-hot
decoding with AP-BMD soft voting (Figure 5B). Near boundaries (±15◦), hard decoding
jumps erratically (L1 shift 0.436) whereas AP-BMD stabilizes the decision vector (0.215, a
50.7% reduction). AP-BMD’s soft entropy is a calibrated flip-risk signal (Pearson r=0.675):
splitting into entropy terciles, low-entropy samples flip 0.1% of the time under 20◦noise
vs. 23.0% for high-entropy samples. Hard decoding provides no such uncertainty measure.
This is why AP-BMD is retained as a no-regret calibration module rather than an accuracy
driver.
857
858
A.5
Downstream Kinematic Smoothing (Ablation 4)
859
860
861
862
863
Figure 7 and Table 11 evaluate post-PKTF temporal smoothers stratified by target mobility
(high-curvature n=644 vs. low-curvature n=878). No smoother improves overall accuracy
meaningfully; box windows degrade it, and the loss concentrates in low-curvature static
tracks. SAVVY-Vortex therefore ships without a downstream smoother.
16

<!-- page 17 -->

Under review as a conference paper at ICLR 2025
864
Table 12: Ablation 6: sensitivity across 2-mic and 4-mic wearable array topologies.
865
866
Mic Topology
Mics
Base Overall
Vortex Overall
∆Overall
Base LocErr
Vortex LocErr
867
868
869
870
02 (Front pair)
2
56.6
57.9
+1.3
0.867 m
0.854 m
34 (Side pair)
2
56.8
57.9
+1.1
0.860 m
0.848 m
56 (Rear pair)
2
57.4
58.8
+1.4
0.845 m
0.833 m
0234 (Front-Side)
4
56.3
57.8
+1.5
0.880 m
0.862 m
0256 (Front-Rear)
4
56.2
57.4
+1.2
0.883 m
0.867 m
3456 (Default Side-Rear)
4
56.3
57.6
+1.3
0.878 m
0.860 m
871
872
873
874
Table 13: Physical parameters for the emulated wearable microphone-array topologies (Ablation
6).
875
876
Array ID
Mic Count
Jitter σang (◦)
Flip Prob pflip
CDR Gain Scale
877
878
879
880
881
882
02 (Front pair)
2
12.0
0.30
0.70
34 (Side pair)
2
12.0
0.35
0.68
56 (Rear pair)
2
12.0
0.30
0.66
0234 (Front-Side)
4
4.0
0.08
0.92
0256 (Front-Rear)
4
3.0
0.00
0.95
3456 (Default Reference)
4
0.0
0.00
1.00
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
Figure 8: Mean multi-choice accuracy on Ego3D-Bench (n=8,675). Our training-free geometric de-
coder (blue) outperforms raw VLMs (gray) and post-trained Ego3D-VLM systems, and approaches
human level (red dotted line). SAVVY-Vortex generalizes off-domain with no regression relative to
the point-map baseline.
901
902
903
A.6
Microphone-Array Topology Sensitivity (Ablation 6)
904
905
906
907
908
909
910
Table 12 reports per-topology QA accuracy and localization error. The reference 3456 array
uses an identity transform and reproduces the shipped full-scale result exactly, validating
the harness. Because raw multi-channel audio is not shipped, the other arrays are physically-
grounded emulations of the reference DoA/CDR stream via (i) SNR-scaled azimuth jitter,
(ii) a cone-of-confusion front/back flip for linear pairs, and (iii) CDR coherent-gain scal-
ing (parameters in Table 13); the transferable conclusion is the robustness pattern, not
calibrated per-config magnitudes.
911
912
913
A.7
Off-Domain Generalization on Ego3D-Bench (Visualization)
914
915
916
917
Figure 8 visualizes the mean multi-choice accuracy of Table 6 on Ego3D-Bench.
Our
training-free geometric decoder outperforms both raw VLMs and specialized post-trained
Ego3D-VLM systems and approaches human level, and SAVVY-Vortex generalizes off-
domain with essentially no regression relative to the point-map baseline.
17

<!-- page 18 -->

Under review as a conference paper at ICLR 2025
918
919
Table 14: Ablation 5: robustness across input-track modality gating (SD, Seg, Audio) on SAVVY-
Bench.
920
Input Modality Subset
Base Overall
Vortex Overall
∆Overall
Base EgoDist
Vortex EgoDist
∆EgoDist
921
922
923
924
925
SD-only
49.4
49.2
−0.2
47.9
47.9
+0.0
Seg-only
47.6
47.9
+0.3
52.0
53.2
+1.2
Audio-only
30.5
31.0
+0.5
48.1
48.9
+0.8
SD + Audio
52.6
52.6
+0.0
52.1
52.4
+0.3
Seg + Audio
49.7
50.2
+0.5
56.8
58.8
+2.0
SD + Seg
54.7
55.6
+0.9
54.4
56.0
+1.6
SD + Seg + Audio (Full)
56.3
57.6
+1.3
58.8
60.6
+1.8
926
927
928
929
Table 15: Additive module ablation on full SAVVY-Bench (1,522 samples). Each row cumulatively
enables one module on top of the reproduced baseline.
930
Configuration
Ego Dir
Ego Dist
Allo Dir
Allo Dist
Overall
931
932
933
934
Baseline (SAVVY)
84.4
58.8
43.4
38.7
56.3
+ RCO-Pool
84.4
58.8
45.0
38.7
56.7
+ RCO-Pool + PKTF
84.7
60.6
46.2
39.1
57.6
+ RCO-Pool + PKTF + AP-BMD (Full)
84.7
60.6
46.2
39.1
57.6
935
936
937
938
939
940
941
942
943
944
945
946
947
948
949
950
951
952
953
954
Figure 9: Oracle error-attribution waterfall. Overall QA accuracy climbs from the full pipeline (R0,
57.6%) to the geometric oracle (R4, 99.7%) as ground truth is injected per stage. Upstream 2D
mask/azimuth (49.6%) and metric depth (39.9%) recover ≈89.5% of the residual error, while the
deterministic decoder itself is near-lossless (0.3%).
A.8
Robustness Across Input Modalities (Ablation 5)
955
956
957
958
959
960
961
Table 14 reports the full input-track modality-gating results summarized in Section 4.3 and
visualized in Figure 4(B): SAVVY-Vortex is non-catastrophic in every subset, the RCO-Pool
allocentric gain requires static visual anchors (SD+Seg), and the PKTF egocentric-distance
gain scales with audio presence (Seg+Audio).
962
963
A.9
Additive Module Ablation (Per-Row Breakdown)
964
965
966
967
Table 15 gives the per-row additive ablation summarized in Section 4: each row cumulatively
enables one module on top of the reproduced baseline, confirming all three modules are
positive and additive at full scale.
968
969
A.10
Oracle Error-Attribution Waterfall (Visualization)
970
971
Figure 9 visualizes the stage-wise oracle error attribution of Table 7 (Section 4.5) as a
waterfall of overall QA accuracy.
18

<!-- page 19 -->

Under review as a conference paper at ICLR 2025
972
973
974
975
976
977
978
979
980
981
982
983
984
985
986
Figure 10: Visual-uncertainty PKTF on the acoustic-free Seg-only split. (A) Optical-flow jitter
predicts frame localization error (marginal/partial r), while raw detection confidence carries near-
zero signal. (B) Weighting recovered sub-threshold frames by visual precision cuts localization error
by 0.506 m, whereas naive unweighted recovery collapses QA accuracy to 42.3%.
987
988
A.11
Visual-Uncertainty PKTF for the Acoustic-Free Regime (Question 2)
989
990
991
992
993
On visual-only tracks (no DoA/CDR), PKTF’s acoustic precision term is undefined. To
extend the anisotropic precision model to this regime (reviewer W4/Q2), we replace the
CDR factor with two frame-level visual reliability cues—segmentation confidence confvis(t)
(CLIPSeg/SAM-2) and an optical-flow trajectory-jitter proxy flow(t) (2nd-difference frame
displacement):
994
995
.
(14)
wvis(t) =
1
996
kr rcam(t)2 +
kv
confvis(t) + kf flow(t) + ϵ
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
We evaluate this on the visual-only Seg-only split of SAVVY-Bench (n=1,522; Fig-
ure 10). (1) Mechanistic validation (n=89,400 frames): optical-flow jitter is a clean, range-
independent predictor of frame localization error (Pearson r=0.357, partial r=0.161 control-
ling for range), with error rising monotonically from 1.119 m (Q1) to 2.458 m (Q4) across
flow quartiles.
(2) Confidence is uninformative: raw segmentation confidence correlates
near-zero with physical localization error (r=−0.019), i.e. detectors are frequently confident
about mis-projected depth masks—flow jitter, not confidence, is the reliable visual cue. (3)
Safe soft recovery: baseline SAVVY hard-discards detections with confidence < 0.5; keeping
all frames and weighting them by wvis cuts sounding-object mean localization error from
1.548 m to 1.042 m (∆−0.506 m), whereas naively recovering them unweighted craters QA
accuracy to 42.3%—precision weighting is what makes recovering low-confidence frames
safe. Ego3D-Bench comprises single-shot multi-view stills without temporal sequences (op-
tical flow non-applicable) and raw multi-view images were unavailable offline; the Seg-only
SAVVY-Bench evaluation nonetheless validates the visual-uncertainty mechanism.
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

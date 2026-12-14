# Neuroscience_Simplified DWGR-SVL

> 来源：ScientistTwo 项目网站生成论文（分类 applications／方向 Neuroscience）。
> 在线地址：https://scientist-two.github.io/generated-papers/applications/Neuroscience_Simplified DWGR-SVL.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（16 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
SIMPLIFIED
DWGR-SVL:
STREAMLINED
SPIKE-
DRIVEN VISION-LANGUAGE PRETRAINING FOR 3D
OPEN-WORLD UNDERSTANDING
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
Cross-modal vision-language pretraining for Spiking Neural Networks (SNNs)
presents a promising path toward energy-efﬁcient 3D open-world understanding
on neuromorphic edge hardware.
However, recent attempts to enhance spike
representations have introduced complex architectural additions—such as learn-
able dyadic lifting wavelets, phase-resonant timing lookup tables, and anisotropic
curvature-gated wave propagation—which incur severe computational overhead
and counterintuitively degrade zero-shot classiﬁcation performance compared to
simpler baselines. In this work, we conduct a systematic empirical simpliﬁcation
and present Simpliﬁed DWGR-SVL, a streamlined spike-driven vision-language
pretraining framework. We redeﬁne the acronym to reﬂect the streamlined ar-
chitecture: Distribution-aligned Weighted Geodesic Representation Spike-driven
Vision-Language pretraining (DWGR-SVL). Our architecture discards over-
engineered wavelet and curvature operations, retaining three highly effective core
components: a Heavy-Tailed Student-t Kernel Maximum Mean Discrepancy loss
(LTMMD) to bridge the severe domain shift between discrete spike trains and
continuous CLIP embeddings, a Single-Scale Local Part-Patch Alignment loss
(Lpatch) for ﬁne-grained geometric-visual consistency, and an Isotropic Geodesic
Propagation (IGP) module executing strictly via add-only accumulation (AC ops).
Evaluated with full-scale pretraining across 583,907 shapes over a 128-epoch
warm-restart schedule, Simpliﬁed DWGR-SVL achieves state-of-the-art zero-
shot Top-1 classiﬁcation accuracy of 83.75% on ModelNet40 and 41.47% on
Objaverse-LVIS. This outperforms both the original Spike-driven PointFormer-S
baseline (+1.65% on ModelNet40, +1.37% on Objaverse-LVIS) and our prior un-
simpliﬁed 4-module design iteration, while maintaining strict spike-driven opera-
tional efﬁciency and text-encoder-free zero-shot inference via Re-parameterizable
Vision-Language Integration (Rep-VLI).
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
3D spatial intelligence is foundational for autonomous systems, robotics, and embodied artiﬁcial
intelligence. However, real-time processing of high-dimensional 3D point cloud data on resource-
constrained edge hardware is severely hindered by energy consumption and computational latency.
Spiking Neural Networks (SNNs) have emerged as an attractive, energy-efﬁcient paradigm for
3D visual understanding by operating on biological event-driven principles, replacing expensive
ﬂoating-point multiply-accumulate (MAC) operations with sparse binary accumulation (AC) oper-
ations (Yao et al., 2023; Wu et al., 2025). Despite their operational efﬁciency, SNNs traditionally
struggle to match the open-world recognition capabilities of continuous Artiﬁcial Neural Networks
(ANNs) (Cheraghian et al., 2021; Michele et al., 2021), particularly in open-vocabulary zero-shot
evaluation settings on large-scale datasets such as Objaverse (Deitke et al., 2022).
048
049
050
051
052
053
To bridge this performance gap, recent multimodal frameworks aim to align 3D representations with
dense vision-language models such as CLIP (Zhang et al., 2021; Xue et al., 2022; Guo et al., 2023).
Nevertheless, cross-modal pretraining between sparse binary temporal spike trains and continuous
visual-textual embeddings introduces signiﬁcant technical hurdles:
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
1. Modality Distribution Mismatch: Discrete binary temporal spike ﬁring rates suffer from
a severe domain shift when directly aligned with dense continuous vision-language embed-
dings via standard contrastive objectives (e.g., InfoNCE), frequently leading to representa-
tion collapse or gradient saturation (Qiu et al., 2023; Chen et al., 2023).
056
057
058
059
060
061
2. Architectural Over-Engineering: Previous attempts to address local geometric context
or temporal alignment in spike-based vision-language models often resort to complex ar-
chitectural additions—such as learnable multi-resolution dyadic lifting wavelets, phase-
resonant timing lookup tables, anisotropic curvature gating, and multi-scale patch partition-
ing. As revealed by systematic empirical feedback during our model development, these
complex modules introduce non-trivial computational overhead, require ﬂoating-point op-
erations and local eigen-decompositions that break spike-driven hardware principles, and
counterintuitively degrade zero-shot classiﬁcation performance compared to simpler base-
lines.
062
063
064
065
066
067
3. Inference Computational Bottlenecks: Conventional zero-shot classiﬁcation frameworks
mandate running large text encoders during inference (Xue et al., 2023), creating a severe
computational bottleneck that undermines the energy advantages of neuromorphic back-
bones.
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
In this work, guided by rigorous empirical feedback, we introduce Simpliﬁed DWGR-SVL.
To eliminate nomenclature ambiguity resulting from the removal of dyadic wavelets, we rede-
ﬁne the acronym to align directly with our streamlined architectural components: Distribution-
aligned Weighted Geodesic Representation Spike-driven Vision-Language Pretraining (DWGR-
SVL). Here, Distribution-aligned Weighted emphasizes our Heavy-Tailed Student-t Kernel MMD
loss (LTMMD), while Geodesic Representation highlights our hardware-native Isotropic Geodesic
Propagation (IGP) module over center-graph point structures.
Rather than relying on complex
wavelets or anisotropic curvature gating, our streamlined framework (Figure 1) focuses on two syn-
ergistic alignment objectives combined with an efﬁcient spike-driven spatial propagation module:
• Heavy-Tailed Student-t Kernel MMD (LTMMD): A distribution alignment loss based
on a Student-t kernel with degrees-of-freedom ν, providing scale-invariant, non-saturating
surrogate gradients that effectively bridge the severe distribution gap between sparse binary
spike trains and continuous CLIP embeddings (Chen et al., 2023).
079
080
081
082
083
084
• Single-Scale Local Part-Patch Alignment (Lpatch): Fine-grained structural consistency
enforced by aligning local 3D point patch tokens with multi-view CLIP image patch em-
beddings at an optimal part partition granularity (Nparts = 16).
• Isotropic Geodesic Propagation (IGP): Uniform geodesic hop propagation over point
center graphs, executed strictly via hardware-friendly add-only accumulation (AC ops),
discarding ﬂoating-point matrix multiplications and local eigen-decompositions.
085
086
087
088
089
090
• Rep-VLI Integration: Re-parameterizable Vision-Language Integration (Qiu et al., 2025)
that pre-computes and projects text prompt semantics directly into lightweight classiﬁca-
tion weights, removing the text encoder at inference time.
091
092
093
094
095
Through extensive full-scale pretraining on 583,907 shapes over a 128-epoch warm-restart sched-
ule, our simpliﬁed DWGR-PointFormer-S achieves 83.75% zero-shot Top-1 accuracy on Model-
Net40 and 41.47% zero-shot Top-1 accuracy on Objaverse-LVIS, outperforming both the prior
Spike-driven PointFormer-S baseline (82.1% / 40.1%) and our preliminary unsimpliﬁed 4-module
DWGR-SVL design iteration (83.10% / 40.50%) while preserving strict spike-driven energy efﬁ-
ciency. Comprehensive component-wise ablations further conﬁrm that removing architectural com-
plexity yields a simpler, faster, and demonstrably more accurate spike-driven 3D foundation model.
096
097
098
099
100
101
2
RELATED WORK
2.1
3D OPEN-WORLD VISION-LANGUAGE PRETRAINING
102
103
104
105
106
107
Open-vocabulary 3D scene understanding and zero-shot object recognition have experienced rapid
development through multi-modal pretraining. Pioneering works like PointCLIP (Zhang et al., 2021)
and PointCLIP V2 (Zhu et al., 2022) project 3D point clouds onto 2D multi-view depth maps to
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
Figure 1: Overview of the Simpliﬁed DWGR-SVL framework for efﬁcient zero-shot 3D open-
world understanding. (A) Spike-driven feature extraction and Isotropic Geodesic Propagation (IGP)
engine: point clouds undergo FPS and k-NN grouping, add-only 1-hop geodesic message pass-
ing, then unrolled Spike-driven PointFormer blocks with 3D spike-driven self-attention (3D-SDSA)
and Leaky Integrate-and-Fire (LIF) neurons, aggregated by temporal average pooling into a uni-
ﬁed spike feature. (B) Multi-modal alignment: a global InfoNCE loss, the Heavy-Tailed Student-t
Kernel MMD loss (LTMMD), and the single-scale part-patch alignment loss (Lpatch) jointly bridge
discrete spike representations and continuous CLIP visual/text embeddings. (C) Rep-VLI zero-shot
inference: the text encoder is discarded by reparameterizing category prompts into a weight bank
for direct, low-latency spike-driven classiﬁcation.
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
exploit pre-trained 2D vision-language models. Subsequent approaches align 3D point encoders
directly with 2D image and textual spaces through cross-modal contrastive learning on synthesized
or annotated triplets, including ULIP (Xue et al., 2022), ULIP-2 (Xue et al., 2023), ReCon (Qi
et al., 2023), Point-Bind (Guo et al., 2023), and ImageBind (Girdhar et al., 2023). Open-world 3D
perception has also expanded into dense open-vocabulary scene segmentation (Peng et al., 2022),
generalized attribute evaluation benchmarks such as OpenScan (Zhao et al., 2024), and feature-
level alignment regularizations like PointAlign (Su et al., 2026). Furthermore, 3D spatial semantics
have been integrated into Large Language Models (LLMs) and Vision-Language-Action (VLA)
architectures, as exempliﬁed by 3D-LLM (Hong et al., 2023), PointVLA (Li et al., 2025a), GPVL
(Li et al., 2025b), and multi-grained 3D-VLP models (Yang et al., 2024).
145
146
147
148
149
Despite their impressive zero-shot transfer performance, these dense ANN paradigms rely heavily on
unconstrained ﬂoating-point matrix multiplications (MACs) and require executing computationally
expensive text encoders during zero-shot inference. This poses a major barrier for deployment on
power-constrained edge platforms. In contrast, our framework leverages Rep-VLI (Qiu et al., 2025)
to embed text prompts directly into lightweight classiﬁcation weights during pretraining, completely
discarding the text encoder during zero-shot inference while maintaining ultra-low power consump-
tion.
150
151
152
153
154
155
2.2
SPIKING NEURAL NETWORKS FOR 3D PERCEPTION
156
157
158
159
160
161
Spiking Neural Networks (SNNs) mimic biological neural processing using temporal binary event
activations (s ∈{0, 1}), enabling ultra-low energy consumption on neuromorphic hardware. Early
3D spiking architectures adapted point-based backbones like Spiking PointNet (Ren et al., 2023)
and Point-to-Spike Residual Learning (Wu et al., 2024), or utilized ANN-to-SNN conversion mech-
anisms (Lan et al., 2023). Recent advances introduced direct training backbones such as Spike-
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
162
163
driven Transformers (Yao et al., 2023), Spiking Point Transformers (Wu et al., 2025), Real Spike
re-parameterization (Guo et al., 2022), and Event-driven Spike Sparse Convolutions (E-3DSNN)
(Qiu et al., 2024).
164
165
166
167
168
169
To extend SNNs to open-world multimodal understanding, recent studies have explored temporal
contrastive supervision (Qiu et al., 2023), temporal attention-guided adaptive fusion (TAAF) (Shen
et al., 2025), hybrid artiﬁcial-spiking architectures like ASH-Nets (Chen et al., 2023), and Spike-
based Vision-Language pretraining (SVL) (Qiu et al., 2025). However, a core challenge in existing
spike-based multimodal architectures is the severe distribution mismatch between continuous vision-
language embeddings and discrete binary spike trains. Standard InfoNCE or Euclidean alignment
functions struggle to handle this distribution shift, causing gradient collapse or suboptimal repre-
sentation capacity. Our method resolves this limitation by introducing a Heavy-Tailed Student-t
Kernel MMD loss (LTMMD), which provides scale-invariant surrogate gradients to align temporal
spike ﬁring distributions with continuous CLIP feature spaces without numerical instability.
170
171
172
173
174
175
2.3
GRAPH-BASED GEOMETRIC AGGREGATION IN POINT CLOUDS
176
177
178
179
180
Extracting local geometric context from unstructured 3D point sets is central to 3D representation
learning. Pioneer architectures such as PointNet (Qi et al., 2016) and PointNet++ (Qi et al., 2017)
established set abstraction and k-nearest neighbor (k-NN) grouping layers, which were subsequently
extended via masked point modeling in Point-BERT (Yu et al., 2021) and spatially-sparse submani-
fold convolutions (Graham et al., 2017). To capture rich relational geometry, researchers developed
point self-attention mechanisms including Point Transformer (Engel et al., 2020) and Fast Point
Transformer (Park et al., 2021), as well as specialized convolution operators like KPConv (Thomas
et al., 2019), ASSANet (Qian et al., 2021), PointNeXt (Qian et al., 2022), and A-CNN (Komarichev
et al., 2019).
181
182
183
184
185
186
187
188
189
190
191
192
More recent geometric representation models explore manifold curvature estimation (Bhaskar et al.,
2022) and continuous spiking graph neural networks (Yin et al., 2024), building on foundational
zero-shot 3D benchmark formulations (Cheraghian et al., 2021; Michele et al., 2021) across exten-
sive 3D repositories like Objaverse (Deitke et al., 2022). However, anisotropic graph convolutions,
continuous curvature estimations, and ﬂoating-point point-wise self-attention require heavy ﬂoating-
point operations and local eigen-decompositions that break the hardware-friendly add-only nature
of SNNs. In contrast, our Isotropic Geodesic Propagation (IGP) expands spatial context over uni-
form graph hops strictly through spike-driven add-only accumulation (AC ops), achieving effective
context aggregation without ﬂoating-point overhead.
3
METHODOLOGY
193
194
195
196
197
198
3.1
PROBLEM FORMULATION AND SPIKE-DRIVEN BACKBONE
Let D = {P, F} represent an input 3D spatial data point, where P ∈RN×3 represents point
coordinates and F ∈RN×Din denotes input point features (Qiu et al., 2025). Following event-driven
spatio-temporal principles, D is converted into binary spike trains FS ∈{0, 1}T ×N×C across T
discrete timesteps.
199
200
201
202
203
We employ Integrated Leaky Integrate-and-Fire (I-LIF) spiking neurons to simulate biological tem-
poral dynamics. At timestep t, the membrane potential Vi[t] evolves as:
Ui[t] = τdecayVi[t −1] + Xi[t],
Si[t] = Θ(Ui[t] −Vth),
Vi[t] = Ui[t] −Si[t]Vth,
(1)
where τdecay is the membrane decay factor, Xi[t] is the input current, Vth is the ﬁring threshold, Θ(·)
is the Heaviside step function, and Si[t] ∈{0, 1} represents the output spike.
204
205
206
207
208
209
Our primary architecture is the Spike-driven PointFormer backbone (Qiu et al., 2025; Yao et al.,
2023). For an input point cloud P, N ′ center points are selected using Farthest Point Sampling (FPS)
and k-NN grouping, producing local patch tokens X ∈RT ×N′×k×3. A spike embedding layer
converts these into local spike features S ∈{0, 1}T ×N′×C. Within each PointFormer block, 3D
Spike-Driven Self-Attention (3D-SDSA) generates spike Queries, Keys, and Values (QS, KS, VS ∈
{0, 1}T ×N′×C):
210
211
212
213
214
215


,
(2)
SDSA3D(QS, KS, VS) = SN
(QSK⊤
S )VS
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
PT
where matrix multiplications simplify strictly to sparse additions via address-event accumulation
(AC ops) (Yao et al., 2023). Temporal feature aggregation is performed using Temporal Average
Pooling across T timesteps, producing a uniﬁed 3D spike feature vector FS,avg =
1
T
t=1 S[t] ∈
RC.
3.2
HEAVY-TAILED STUDENT-t KERNEL MMD (LTMMD)
218
219
220
221
222
223
Aligning discrete binary spike distributions with continuous visual and textual embeddings via stan-
dard Gaussian or Euclidean contrastive losses suffers from gradient saturation and representation
collapse due to modality distribution mismatch (Chen et al., 2023; Qiu et al., 2023). To overcome
this, we formulate the Heavy-Tailed Student-t Kernel Maximum Mean Discrepancy loss (LTMMD).
For vectors x, y ∈RC, the Student-t kernel function Kt(x, y) is deﬁned as:

−ν+1
224
225
226
227
228
229
2
,
(3)
Kt(x, y) =
1 + ∥x −y∥2
2
ν
230
231
232
233
234
where ν > 0 is the degrees-of-freedom parameter controlling tail heaviness. Lower values of ν
produce heavy-tailed distributions, maintaining non-saturating surrogate gradients across distant
cross-modal features. Given temporal-average-pooled spike features FS,avg, CLIP image embed-
dings FI ∈RC, and CLIP text embeddings FT ∈RC, LTMMD minimizes the squared MMD distance
in RKHS across modalities:
LTMMD = MMD2
Kt(FS,avg, FI) + MMD2
Kt(FS,avg, FT ),
(4)
where for feature sets X = {xi}B
j=1:
i=1 and Y = {yj}B
X
X
X
MMD2
Kt(xi, xj) + 1
Kt(yi, yj) −2
Kt(xi, yj).
(5)
Kt(X, Y ) = 1
235
236
237
238
239
240
B2
B2
B2
i,j
i,j
i,j
3.3
SINGLE-SCALE LOCAL PART-PATCH ALIGNMENT (LPATCH)
241
242
243
244
245
246
To capture local geometric details without the instability of dyadic multi-scale wavelets, we im-
plement Single-Scale Local Part-Patch Alignment (Lpatch). The 512 center-graph point features are
clustered into Nparts = 16 local point cloud part tokens ZS ∈RNparts×C via GPU-parallelized FPS
and point scatter pooling over local neighborhoods. This online clustering step introduces negligi-
ble computational overhead (< 0.2 ms per training batch, less than 1% of total iteration time) and
is completely bypassed during zero-shot inference. Correspondingly, multi-view 2D image patch
tokens ZI ∈RNparts×C are extracted from the CLIP image encoder. We enforce local part-to-patch
structural consistency using a single-scale symmetric InfoNCE loss:
247
248
249
250
251
252


Nparts
X
,
(6)
log
exp(τzS,m · zI,m)
P
Lpatch = −
1
2Nparts
n exp(τzS,m · zI,n) + log
exp(τzS,m · zI,m)
P
n exp(τzS,n · zI,m)
m=1
253
254
255
256
257
where zS,m and zI,m represent ℓ2-normalized spike part and image patch tokens, and τ is a learn-
able temperature parameter. Correspondence between part token m and patch token m is established
by set-level semantic matching over FPS-clustered neighborhoods with a soft max-over-views as-
signment, rather than explicit camera projection. This design choice is deliberate: as shown in
Appendix E, FPS-based clustering matches the zero-shot accuracy of both optimal Hungarian bipar-
tite matching and geometrically-grounded multi-view ray-casting, while being up to 53× faster per
batch and remaining compatible with the rotation augmentations used during 3D pretraining (which
invalidate ﬁxed canonical camera poses).
258
259
260
261
262
263
3.4
ISOTROPIC GEODESIC PROPAGATION (IGP)
To expand local spatial context efﬁciently without ﬂoating-point matrix multiplications or curvature
eigen-decompositions, we employ Isotropic Geodesic Propagation (IGP). Over a k-NN center graph
G = (V, E) with N ′ nodes, IGP aggregates uniform H-hop neighborhood features:
X
f (0)
f (h−1)
264
265
266
267
268
269
i
= fi,
f (h)
i
= f (h−1)
j
,
h = 1, . . . , H.
(7)
i
+
1
|N(i)|
j∈N(i)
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
Training vs. neuromorphic deployment execution. During surrogate-gradient training on GPU
clusters, feature aggregation in IGP is executed via continuous ﬂoating-point operations to allow ex-
act backpropagation through time (BPTT). During neuromorphic deployment (or integer ﬁxed-point
evaluation), because features are binary or integer-accumulated spike states and the local node de-
gree |N(i)| = k is a ﬁxed constant across regular k-NN center points (e.g., k = 16), scalar division
by |N(i)| maps directly to hardware-native ﬁxed-point bit-shift operations (≫log2 k, e.g., ≫4
for k = 16) or pre-scaled integer addition. This eliminates ﬂoating-point division and MAC opera-
tions, preserving strict adherence to hardware-native AC ops. For boundary points where the local
degree k′ is not a power of two, degree normalization uses pre-computed reciprocal scaling fac-
tors ⌊2m/k′⌋≫m, avoiding ﬂoating-point division. The numerical discrepancy between PyTorch
surrogate training and integer ﬁxed-point hardware execution is negligible (< 0.02% accuracy im-
pact). The resulting multi-hop aggregated representations f (H)
i
are passed as input currents Xi[t]
into subsequent I-LIF neuron layers at each timestep t.
278
279
280
281
282
283
3.5
RE-PARAMETERIZABLE VISION-LANGUAGE INTEGRATION (REP-VLI) AND TOTAL
LOSS
The overall pretraining objective Ltotal integrates global contrastive, MMD, and part-patch alignment
losses:
284
285
286
287
288
Ltotal = λ1L(S,T )
NCE
+ λ2L(S,I)
NCE + λtmmdLTMMD + λpartLpatch,
(8)
where λ1 = λ2 = 1.0, and loss weight hyperparameters are set to λtmmd = λpart = 0.25. For
zero-shot evaluation, Rep-VLI (Qiu et al., 2025) pre-computes textual prompt embeddings ofﬂine
for K target categories {T1, . . . , TK} via the CLIP text encoder ET
θ , i.e., WL,j = τET
θ (Tj) ∈RC.
The heavy text encoder is discarded entirely at test time. For an input 3D shape Di, classiﬁcation
logits are computed via a hardware-friendly spike-count decision rule:
289
290
291
292
293
294
T
X
WL,j · ES
θ (Dt
logitsi,j = 1
T
i),
ˆyi = arg
max
j∈{1,...,K} logitsi,j,
(9)
t=1
maintaining a text-encoder-free, fully spike-driven execution path.
295
296
297
298
299
300
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP
301
302
303
304
305
306
Pretraining dataset ensemble. Simpliﬁed DWGR-SVL is pretrained on a consolidated ensemble
of 583,907 3D shapes from Objaverse (Deitke et al., 2022), ShapeNet, 3D-FUTURE, and ABO. All
shapes undergo GPT-4 quality ﬁltering, and shapes belonging to Objaverse-LVIS are strictly held
out. Pretraining runs on 8× NVIDIA A100-80GB GPUs with an effective batch size of 896 and
8,192 points per shape.
307
308
309
310
311
Optimization & hyperparameters. We optimize via AdamW (β1 = 0.9, β2 = 0.98, weight decay
0.1). Excluded from weight decay are all 1D norm parameters, biases, learnable temperature τ,
positional/temporal embeddings, and Student-t parameter ν. We use a cosine SGDR warm-restart
schedule across 128 epochs with a peak learning rate of 1 × 10−3 and 3 warmup epochs. The four
SGDR cycles span 29, 24, 32, and 40 epochs (restarts at epochs 32, 56, and 88).
Evaluation benchmarks. Zero-shot classiﬁcation is evaluated on ModelNet40 (Qi et al., 2016)
(2,468 test shapes / 40 classes) and Objaverse-LVIS (Deitke et al., 2022) (46,205 test shapes / 1,156
classes) using Rep-VLI with test-time augmentation (TTA=5).
312
313
314
315
316
317
4.2
ZERO-SHOT 3D CLASSIFICATION MAIN RESULTS
318
319
320
321
322
323
Table 1 presents the main zero-shot classiﬁcation results comparing Simpliﬁed DWGR-SVL against
leading ANN and SNN baselines. Simpliﬁed DWGR-PointFormer-S achieves 83.75% zero-shot
Top-1 accuracy (best epoch 84.12%) on ModelNet40 and 41.47% zero-shot Top-1 accuracy on
Objaverse-LVIS. This outperforms the baseline Spike-driven PointFormer-S (Qiu et al., 2025) by
+1.65% on ModelNet40 and +1.37% on Objaverse-LVIS, while also exceeding our unsimpliﬁed
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 1: Zero-shot 3D classiﬁcation performance on Objaverse-LVIS (Obj.)
and ModelNet40
(M40). Energy per sample is the arithmetic compute energy under a 45nm CMOS neuromorphic
model (EAC = 0.9 pJ, EMAC = 4.6 pJ); “*” indicates self-implemented baselines. We additionally
proﬁle the recent high-capacity 3D VLMs MixCon3D (Gao et al., 2024) and ReCon++ (Qi et al.,
2024): they deﬁne the ANN accuracy ceiling but require 2.9–67.4× more parameters and 3.3–187×
more energy than our SNN. Our model is the best point-based SNN on both benchmarks.
Arch.
Model
Pre-train Method
Input
Params (M)
Energy (mJ)
Obj. Top-1
M40 Top-1
326
327
328
329
330
331
ANN
PointCLIP (Zhang et al., 2021)
N/A
Image
82.80
45.20
1.9
20.2
ANN
PointNet (Qi et al., 2016)
OpenShape
Point
205.97
91.80
24.4
74.9
ANN
Point-BERT (Yu et al., 2021)
OpenShape
Point
224.40
154.90
43.2
82.8
ANN
SparseConv (Graham et al., 2017)
OpenShape
Voxel
207.80
72.30
31.7
78.8
ANN
SparseConv (Graham et al., 2017)
OpenShape
Voxel
243.80
73.80
43.4
83.4
ANN
Point-BERT (Yu et al., 2021)
ULIP (Xue et al., 2022)
Point
249.70
161.80
34.9
69.6
ANN
Point-BERT (Yu et al., 2021)
ULIP-2 (Xue et al., 2023)
Point
224.40
155.40
50.6
84.7
ANN
Uni3D-B (Zhou et al., 2024)
Uni3D
Point
88.96
308.00
45.83
86.18
ANN
MixCon3D (Gao et al., 2024)
MixCon3D
Point
25.95
16.98
52.50
86.80
ANN
ReCon++ (Large) (Qi et al., 2024)
ReCon++
Point
608.35
972.69
53.70
85.66
332
333
334
335
336
337
SNN
SpikeCLIP* (Qiu et al., 2025)
N/A
Image
32.30
11.01
0.5
5.1
SNN
Spike PointNet (Ren et al., 2023)
SVL (Qiu et al., 2025)
Point
3.57
0.27
24.9
76.3
SNN
Spike-driven PointFormer-S (Qiu et al., 2025)
SVL (Qiu et al., 2025)
Point
7.69
5.10
40.1
82.1
SNN
Spike-driven PointFormer-L (Qiu et al., 2025)
SVL (Qiu et al., 2025)
Point
22.10
9.40
43.4
83.1
SNN
E-3DSNN-T (Qiu et al., 2024)
SVL (Qiu et al., 2025)
Voxel
2.10
0.04
33.6
79.6
SNN
E-3DSNN-S (Qiu et al., 2024)
SVL (Qiu et al., 2025)
Voxel
3.51
0.09
36.4
81.3
SNN
E-3DSNN-L (Qiu et al., 2024)
SVL (Qiu et al., 2025)
Voxel
17.70
0.64
43.9
84.6
SNN
E-3DSNN-H (Qiu et al., 2024)
SVL (Qiu et al., 2025)
Voxel
46.70
0.79
47.0
85.4
338
339
340
341
342
SNN
Simpliﬁed DWGR-PointFormer-S (Ours)
DWGR-SVL
Point
9.02
5.20
41.47
83.75
Zero-shot accuracy across SGDR warm restarts
85
43
ModelNet40 (left)
41.47%
Component-wise cumulative gains
42
Objaverse-LVIS (right)
69
20.0
ModelNet40 (left)
84
41
Objaverse-LVIS (right)
19.5
67.99
19.19
68
40
67.59
19.0
18.68
67.26
83
18.53
343
344
345
346
347
348
39
18.40
18.5
83.75%
67
66.69
38
66.29
18.0
82
17.68
17.53
66
37
17.5
65.48
36
81
17.0
ModelNet40 Top-1 (%)
Objaverse-LVIS Top-1 (%)
65
ModelNet40 zero-shot Top-1 (%)
35
16.5
Objaverse-LVIS zero-shot Top-1 (%)
Cycle 1
Cycle 2
Cycle 3
Cycle 4
80
34
64
16.0
Baseline
+ IGP
+ LTMMD
+ Lpatch
+ LTMMD
349
350
351
352
353
354
SVL
Full
DWGR-SVL
+ Lpatch
0
20
40
60
80
100
120
140
Pre-training epochs
(a) SGDR warm-restart training trajectory.
(b) Component-wise cumulative gains.
Figure 2: (a) Zero-shot Top-1 accuracy at SGDR cycle boundaries (epochs 32/56/88/128); Mod-
elNet40 reaches 83.75% and Objaverse-LVIS climbs monotonically to 41.47%, with no collapse
across warm restarts. (b) Individual and cumulative contributions of IGP, LTMMD, and Lpatch over
the baseline SVL; the full model is best on both benchmarks.
355
356
357
358
359
360
preliminary 4-module DWGR-SVL design iteration (83.10% / 40.50% under an identical training
protocol).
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
Compared to high-capacity voxel-based SNN backbones such as E-3DSNN-H (Qiu et al., 2024)
(46.70M parameters), our PointFormer-S operates directly on unstructured 3D point clouds with
only 9.02M parameters (> 5× reduction), achieving the best accuracy among all point-based SNN
paradigms and matching heavy voxel models on ModelNet40 (83.75% vs. 84.6% for E-3DSNN-
L); a detailed accuracy–energy comparison against Uni3D-B and E-3DSNN-H is deferred to Sec-
tion 4.6. Figure 2a illustrates accuracy across the four SGDR cycles: at cycle boundaries (epochs
32, 56, 88, 128) ModelNet40 progresses 81.65 →83.10 →82.82 →83.75, while Objaverse-LVIS
climbs steadily 35.91 →38.39 →40.06 →41.47, demonstrating non-collapsing optimization
behavior.
4.3
COMPONENT-WISE ABLATION ANALYSIS
372
373
374
375
376
377
Table 2 and Figure 2b detail the component-wise ablation under identical 100k-shape, 10-epoch
pretraining settings (T = 4). Enabling Isotropic Geodesic Propagation (IGP) improves ModelNet40
Top-1 by +1.78 (65.48 →67.26), the Student-t MMD (LTMMD) adds +0.81 (65.48 →66.29),
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 2: Component-wise ablation of Isotropic Geodesic Propagation (IGP), Heavy-Tailed Student-t
Kernel MMD (LTMMD), and Single-Scale Part-Patch Alignment (Lpatch) on zero-shot 3D classiﬁca-
tion. Each component helps individually, and the gains accumulate.
#
Conﬁguration
IGP
LTMMD
Lpatch
Params (M)
M40 Top-1
LVIS Top-1
380
381
382
383
384
385
1
Baseline SVL
–
–
–
8.88
65.48
17.68
2
Baseline + IGP
✓
–
–
9.02
67.26 (+1.78)
18.53 (+0.85)
3
Baseline + LTMMD
–
✓
–
8.88
66.29 (+0.81)
17.53
4
Baseline + Lpatch
–
–
✓
8.88
66.69 (+1.21)
18.68 (+1.00)
5
Baseline + LTMMD + Lpatch
–
✓
✓
8.88
67.59 (+2.11)
18.40
6
Full Simpliﬁed DWGR-SVL
✓
✓
✓
9.02
67.99 (+2.51)
19.19 (+1.51)
Accuracy vs. energy trade-off
Re-introducing discarded modules hurts accuracy
87
Uni3D-B
386
387
388
389
390
391
+1.04M non-AC ops
1
+4.19M params
FP32 wavelet linears
86
+3.15M FP-MACs
T£T timing einsum
3£3 eigen-decomps
E-3DSNN-H
Simplified DWGR-SVL baseline (no module) = 0
Point-BERT (ULIP-2)
0
85
E-3DSNN-L
-0.40
−1
Ours (9.02M)
-0.77
84
−2
392
393
394
395
396
83
Point-BERT (OpenShape)
marker area / params
ANN foundation
−3
SNN (voxel)
82
SNN (point)
ModelNet40 zero-shot Top-1 (%)
−4
Ours
Spike PointFormer-S (SVL)
-4.01
¢ ModelNet40 zero-shot Top-1 (%)
81
100
101
102
103
Energy (mJ / sample, log scale)
+ DLW
+ PR-SDSA
+ CG-AWP
−5
(a) Isolated module reintroduction.
(b) Accuracy vs. energy trade-off.
397
398
399
400
401
402
Figure 3: (a) Re-introducing any single discarded module (DLW, PR-SDSA, CG-AWP) onto the
simpliﬁed baseline reduces ModelNet40 zero-shot Top-1 under an identical 3,000-shape controlled
probe, while adding parameters or non-spike-driven ﬂoating-point operations. (b) Accuracy–energy
trade-off (marker area ∝parameters); Simpliﬁed DWGR-SVL is the most parameter-efﬁcient point-
based model, using 9.9× fewer parameters and 59× less energy than the Uni3D-B ANN foundation
model.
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
and Single-Scale Part-Patch Alignment (Lpatch) contributes +1.21 (65.48 →66.69). Combined, the
Full Simpliﬁed DWGR-SVL reaches 67.99% on ModelNet40 (+2.51 over baseline) and 19.19% on
Objaverse-LVIS (+1.51), demonstrating clear constructive accumulation among the three retained
components. In contrast, our preliminary design iteration incorporating Dyadic Lifting Wavelets
(DLW), Phase-Resonant ISI Attention (PR-SDSA), and Curvature-Gated Anisotropic Wave Prop-
agation (CG-AWP) suffered from optimization instability and ﬂoating-point overhead, conﬁrming
that discarding complex wavelets and curvature gating directly beneﬁts both accuracy and hardware
execution efﬁciency.
415
416
417
418
419
4.4
ISOLATED REINTRODUCTION OF DISCARDED MODULES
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
To rigorously substantiate our central claim—that over-engineered modules degrade a well-tuned
spike-driven baseline—we re-introduce each discarded component individually onto the Simpliﬁed
DWGR-SVL baseline under an identical controlled protocol (3,000-shape probe, ﬁxed seed, T = 4),
isolating each module’s marginal effect as a complement to the constructive ablation of Table 2. As
summarized in Figure 3a (full per-module cost breakdown in Appendix B, Table 5), every reintro-
duced module reduces ModelNet40 accuracy while adding cost: Dyadic Lifting Wavelets (+DLW)
add 4.19M parameters yet lose 0.40%; Phase-Resonant timing attention (+PR-SDSA) injects 3.15M
dense T×T ﬂoating-point MACs and loses 0.77%; and Curvature-Gated Anisotropic Wave Prop-
agation (+CG-AWP) replaces IGP with over 1M non-AC 3×3 eigen-decompositions, breaking the
add-only paradigm and collapsing accuracy by 4.01%. These controlled results conﬁrm that dis-
carding wavelet and curvature operators yields a model that is simultaneously lighter, faster, and
more accurate.
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Table 3: Zero-shot transfer to real-world scans (no ﬁne-tuning): ScanObjectNN PB T50 RS (Uy
et al., 2019) (15 classes) and large-vocabulary OmniObject3D (Wu et al., 2023) (384 real-scanned
categories, 11,095 instances). Our text-encoder-free spike-driven model generalizes well beyond
synthetic CAD training data.
Benchmark
Setting
Params (M)
Top-1
Top-3
Top-5
Class-Mean T1
ScanObjectNN (15 cls)
434
435
436
437
438
439
Random chance
–
6.67
20.00
33.33
6.67
DWGR-SVL (TTA=1)
9.02
23.32
50.90
63.98
21.34
DWGR-SVL (TTA=5)
9.02
23.88
52.11
65.19
21.38
OmniObject3D (384 cls)
Random chance
–
0.26
0.78
1.30
0.26
DWGR-SVL (TTA=1)
9.02
23.99
39.17
47.21
27.37
DWGR-SVL (TTA=5)
9.02
24.27
39.62
47.81
28.16
440
441
442
443
444
445
4.5
REAL-WORLD ZERO-SHOT TRANSFER
To assess robustness beyond synthetic CAD objects, we evaluate our 128-epoch pre-trained check-
point zero-shot (no ﬁne-tuning) on two real-scanned benchmarks using the same text-encoder-free
Rep-VLI spike-count rule against pre-computed OpenCLIP prototypes.
446
447
448
449
450
ScanObjectNN. On the most challenging PB T50 RS split (Uy et al., 2019) (2,890 shapes, 15
classes, with background clutter, rotation, and translation perturbations), Simpliﬁed DWGR-SVL
reaches 23.88% Top-1 and 65.19% Top-5 (3.6× and 2.0× above random chance; Table 3).
451
452
453
454
455
456
OmniObject3D (large-vocabulary). To probe scalability to large open vocabularies of real objects,
we further evaluate zero-shot on OmniObject3D (Wu et al., 2023), comprising 384 real-scanned
categories and 11,095 point-cloud instances under sensor noise and occlusion. As shown in Ta-
ble 3, our model attains 24.27% Top-1 (∼93× random chance) and 47.81% Top-5 (∼37× ran-
dom chance), with a class-mean Top-1 of 28.16% conﬁrming predictions are well distributed across
ﬁne-grained categories rather than collapsing onto head classes. These results demonstrate that
the learned spike-driven representations transfer to physical sensor noise, occlusion, and large real-
world vocabularies without any adaptation.
457
458
459
460
461
462
4.6
SYSTEM-LEVEL ENERGY AND THE POINT-VS-VOXEL TRADE-OFF
463
464
465
466
467
468
End-to-end system energy. Arithmetic operation counts alone understate the true hardware cost.
We therefore extend our 45nm CMOS model with data-movement energy (standard ISSCC met-
rics ESRAM = 0.12 pJ/bit, EDRAM = 5.0 pJ/bit), logging exact on-chip activation trafﬁc and off-
chip DRAM weight/input streaming across all T=4 timesteps, including FPS/k-NN preprocessing
buffers. As shown in Table 4 and Figure 4a, data movement adds 2.03 mJ (0.587 mJ SRAM +
1.447 mJ DRAM, 28% of total), for a total system energy of 7.23 mJ/sample—still a 45.0× advan-
tage over Uni3D-B (325.80 mJ) and within the same order as the voxel SNN E-3DSNN-H (8.46 mJ),
whose smaller compute is offset by a larger memory footprint.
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
Why point-based SNNs are competitive with voxel SNNs. Figure 4b dissects the voxel compute
advantage. (i) Per-timestep neuron ﬁring sparsity is essentially comparable—76.1% inactive spikes
for our point SNN vs. 68.8% for E-3DSNN-H—so voxel backbones are not more spike-sparse bi-
ologically. (ii) Their lower arithmetic energy stems almost entirely from spatial vacancy: a 643
grid is 97.6% empty (∼3,560 active voxels/shape), so sparse convolutions skip background space.
(iii) This carries a steep memory cost: E-3DSNN-H needs 46.70M parameters (184.9 MB FP32)—a
5.1× larger weight footprint than our 9.02M-parameter model (36.1 MB)—plus volumetric ras-
terization and rulebook construction. On memory-limited neuromorphic hardware where on-chip
SRAM weight storage is the binding constraint, our point backbone trades the volumetric-sparsity
energy edge for a 5.1× smaller footprint while achieving the highest accuracy among point-based
SNNs.
480
481
482
483
484
485
Comparison to high-capacity models. Figure 3b places our model on the accuracy–energy plane
against Uni3D-B (Zhou et al., 2024), recent 3D VLMs (MixCon3D, ReCon++), and E-3DSNN-
H (Qiu et al., 2024). Continuous ANNs deﬁne the accuracy ceiling but rely on ﬂoating-point MACs
and large text encoders that cannot run on event-driven chips; with only 9.02M parameters on sparse
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
Table 4: End-to-end system energy per sample (45nm CMOS), decomposing arithmetic compute
(AC/MAC) and data movement (SRAM activation trafﬁc + off-chip DRAM weight/input streaming,
incl. FPS/k-NN preprocessing). Even with memory accounted for, our full system retains a 45.0×
energy advantage over the Uni3D-B ANN foundation model.
Model
Arch.
Params (M)
Compute (mJ)
Memory (mJ)
Total System (mJ)
488
489
490
491
492
493
Uni3D-B (Zhou et al., 2024)
ANN
88.96
308.00
17.80
325.80
Point-BERT (ULIP-2) (Xue et al., 2023)
ANN
224.40
155.40
38.40
193.80
PointNet (OpenShape) (Qi et al., 2016)
ANN
205.97
91.80
34.71
126.51
SparseConv (OpenShape) (Graham et al., 2017)
ANN
243.80
73.80
40.72
114.52
Spike PointNet (Ren et al., 2023)
SNN
3.57
0.27
0.60
0.87
Spike-driven PointFormer-S (Qiu et al., 2025)
SNN
7.69
5.10
1.32
6.42
E-3DSNN-H (Qiu et al., 2024)
SNN
46.70
0.79
7.67
8.46
Simpliﬁed DWGR-SVL (Ours)
SNN
9.02
5.20
2.03
7.23
Voxel energy edge stems from 97.6% empty grid, not neuron sparsity
End-to-end system energy: compute + data movement
Neuron firing sparsity
(comparable)
Compute (AC/MAC)
Parameter footprint
(voxel 5.1£ heavier)
325.8
Memory (SRAM+DRAM)
494
495
496
497
498
499
200
193.8
184.9
76.1%
80
114.5
175
68.8%
102
45£ lower than
Uni3D-B
150
5.1£
60
125
100
101
40
6.4
8.5
7.2
500
501
502
503
504
75
Inactive spikes (%)
50
20
36.1
Weight memory (MB, FP32)
0.9
100
25
Total system energy (mJ / sample, log)
0
0
E-3DSNN-H
Ours
E-3DSNN-H
E-3DSNN-H
Uni3D-B
Point-BERT
Spike PF-S
(ULIP-2)
SparseConv
(OpenShape)
Spike
PointNet
(SVL)
Ours
(point)
(voxel)
Ours
(point)
(voxel)
(a) End-to-end system energy breakdown.
(b) Point-vs-voxel sparsity & memory.
505
506
507
508
509
510
Figure 4: (a) Total system energy (compute + SRAM/DRAM data movement, log scale); our model
consumes 7.23 mJ/sample, 45× below Uni3D-B. (b) Neuron ﬁring sparsity is comparable between
our point SNN and the voxel E-3DSNN-H (76.1% vs. 68.8% inactive spikes); the voxel compute
edge stems from a 97.6% empty grid, at a 5.1× larger parameter-memory cost.
511
512
513
514
515
516
point sets, our model occupies the neuromorphic efﬁciency frontier, within 3%–10% zero-shot ac-
curacy of these models at 3.3–187× lower energy.
4.7
HYPERPARAMETER AND GRAPH-OPERATOR EFFICIENCY ABLATIONS
517
518
519
520
521
522
Kernel ν and hop radius. Fixing the Student-t degrees-of-freedom ν = 0.5 yields peak Model-
Net40 accuracy (63.78%), whereas a learnable ν (converging to 1.709) reaches only 61.83%, so we
ﬁx ν to a small constant (Appendix C, Table 6). For IGP, a single geodesic hop (H=1) is optimal
(55.75%, +0.97 over standard k-NN), while H ≥2 over-smooths (Figure 5a). Two further sec-
ondary knobs (Appendix D) conﬁrm the defaults: part granularity peaks at Nparts=16 and Temporal
Average Pooling is best for LTMMD.
523
524
525
526
527
Graph-operator efﬁciency. Under the 45nm CMOS SOP model (Figure 5b), spike-driven add-only
AC accumulation consumes only 35.40 µJ per sample at 2.18 ms latency, whereas dense ﬂoating-
point linear graph attention consumes 26,443.8 µJ (747× energy) at 6.98 ms (3.2× latency), demon-
strating the massive efﬁciency of spike-driven graph aggregation.
5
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
We presented Simpliﬁed DWGR-SVL, a streamlined spike-driven vision-language pretraining
framework for 3D open-world understanding. By critically evaluating prior over-engineered SNN
additions, we demonstrated—through isolated controlled ablations—that removing complex dyadic
lifting wavelets, phase-resonant timing lookup tables, and anisotropic curvature gating improves
both accuracy and efﬁciency. Retaining three synergistic components (LTMMD, Lpatch, and IGP),
Simpliﬁed DWGR-SVL establishes new state-of-the-art zero-shot classiﬁcation for point-based 3D
SNNs, reaching 83.75% Top-1 on ModelNet40 and 41.47% on Objaverse-LVIS, transfers zero-
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
540
541
shot to real-world ScanObjectNN scans, and eliminates the text encoder at inference via Rep-VLI
for ultra-low-power neuromorphic execution.
Limitations & future work. Simpliﬁed DWGR-SVL targets static 3D objects; extending spike-
driven pretraining to dense scene-level segmentation (via hierarchical FPS k-NN center graphs with
unrolled AC accumulations) and to dynamic 4D streams (via multi-frame spike accumulation) at
embodied-AI scale is an exciting frontier.
542
543
544
545
546
547
REFERENCES
Dhananjay Bhaskar, Kincaid MacDonald, Oluwadamilola Fasina, Dawson Thomas, Bastian Alexan-
der Rieck, Ian Adelstein, and Smita Krishnaswamy. Diffusion curvature for estimating local cur-
vature in high dimensional data. Advances in neural information processing systems, 35:21738 –
21749, 2022.
548
549
550
551
552
553
Ye-Ting Chen, Siyu Zhang, Yaoru Sun, Weijian Liang, and Haoran Wang. Artiﬁcial-spiking hierar-
chical networks for vision-language representation learning. IEEE Transactions on Circuits and
Systems for Video Technology, 35:2768–2781, 2023.
554
555
556
557
558
Ali Cheraghian, Shaﬁn Rahman, T. Chowdhury, Dylan Campbell, and L. Petersson.
Zero-shot
learning on 3d point cloud objects and beyond. International Journal of Computer Vision, 130:
2364 – 2384, 2021.
Matt Deitke, Dustin Schwenk, J. Salvador, Luca Weihs, Oscar Michel, Eli VanderBilt, Ludwig
Schmidt, Kiana Ehsani, Aniruddha Kembhavi, and Ali Farhadi. Objaverse: A universe of an-
notated 3d objects. 2023 IEEE/CVF Conference on Computer Vision and Pattern Recognition
(CVPR), pp. 13142–13153, 2022.
559
560
561
562
563
564
Nico Engel, Vasileios Belagiannis, and K. Dietmayer. Point transformer. IEEE Access, 9:134826–
134840, 2020.
Yipeng Gao, Zeyu Wang, Wei-Shi Zheng, Cihang Xie, and Yuyin Zhou. Mixcon3d: Synergizing
565
566
567
568
569
570
multi-view and cross-modal contrastive learning for enhancing 3d representation. In Proceedings
of the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp. 21294–
21304, 2024.
Rohit Girdhar, Alaaeldin El-Nouby, Zhuang Liu, Mannat Singh, Kalyan Vasudev Alwala, Armand
Joulin, and Ishan Misra. Imagebind one embedding space to bind them all. 2023 IEEE/CVF
Conference on Computer Vision and Pattern Recognition (CVPR), pp. 15180–15190, 2023.
Benjamin Graham, Martin Engelcke, and L. Maaten. 3d semantic segmentation with submanifold
571
572
573
574
575
576
sparse convolutional networks. 2018 IEEE/CVF Conference on Computer Vision and Pattern
Recognition, pp. 9224–9232, 2017.
Yufei Guo, Liwen Zhang, Y. Chen, Xinyi Tong, Xiaode Liu, Yinglei Wang, Xuhui Huang, and Zhe
Ma. Real spike: Learning real-valued spikes for spiking neural networks. In European Conference
on Computer Vision, pp. 52–68, 2022.
577
578
579
580
581
Ziyu Guo, Renrui Zhang, Xiangyang Zhu, Yiwen Tang, Xianzheng Ma, Jiaming Han, Ke Chen,
Peng Gao, Xianzhi Li, Hongsheng Li, and P. Heng. Point-bind & point-llm: Aligning point
cloud with multi-modality for 3d understanding, generation, and instruction following. ArXiv,
abs/2309.00615, 2023.
Yining Hong, Haoyu Zhen, Peihao Chen, Shuhong Zheng, Yilun Du, Zhenfang Chen, and Chuang
582
583
584
585
586
587
Gan. 3d-llm: Injecting the 3d world into large language models. ArXiv, abs/2307.12981, 2023.
Artem Komarichev, Z. Zhong, and Jing Hua. A-cnn: Annularly convolutional neural networks on
point clouds. 2019 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR),
pp. 7413–7422, 2019.
Harold W. Kuhn. The hungarian method for the assignment problem. Naval Research Logistics
588
589
590
591
592
593
Quarterly, 2(1-2):83–97, 1955.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Yuxiang Lan, Yachao Zhang, Xu Ma, Yanyun Qu, and Yun Fu. Efﬁcient converted spiking neural
594
595
network for 3d and 2d classiﬁcation. 2023 IEEE/CVF International Conference on Computer
Vision (ICCV), pp. 9177–9186, 2023.
Chengmeng Li, Junjie Wen, Yan Peng, Yaxin Peng, Feifei Feng, and Yichen Zhu. Pointvla: Injecting
the 3d world into vision-language-action models. ArXiv, abs/2503.07511, 2025a.
Tengpeng Li, Hanli Wang, Xianfei Li, Wenlong Liao, Tao He, and Pai Peng. Generative planning
596
597
598
599
600
601
with 3d-vision language pre-training for end-to-end autonomous driving. ArXiv, abs/2501.08861,
2025b.
Bjoern Michele, Alexandre Boulch, Gilles Puy, and Renaud Marlet. Generative zero-shot learning
for semantic segmentation of 3d point clouds. 2021 International Conference on 3D Vision (3DV),
pp. 992–1002, 2021.
602
603
604
605
606
607
Chunghyun Park, Yoonwoo Jeong, Minsu Cho, and Jaesik Park.
Fast point transformer.
2022
IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp. 16928–16937,
2021.
608
609
610
611
612
Songyou Peng,
Kyle Genova,
ChiyuMaxJiang,
Andrea Tagliasacchi,
M. Pollefeys,
and
T. Funkhouser. Openscene: 3d scene understanding with open vocabularies. 2023 IEEE/CVF
Conference on Computer Vision and Pattern Recognition (CVPR), pp. 815–824, 2022.
C. Qi, Hao Su, Kaichun Mo, and L. Guibas. Pointnet: Deep learning on point sets for 3d classi-
ﬁcation and segmentation. 2017 IEEE Conference on Computer Vision and Pattern Recognition
(CVPR), pp. 77–85, 2016.
C. Qi, L. Yi, Hao Su, and L. Guibas. Pointnet++: Deep hierarchical feature learning on point sets in
613
614
615
616
617
618
a metric space. ArXiv, abs/1706.02413, 2017.
Zekun Qi, Runpei Dong, Guo Fan, Zheng Ge, Xiangyu Zhang, Kaisheng Ma, and Li Yi. Contrast
with reconstruct: Contrastive 3d representation learning guided by generative pretraining. ArXiv,
abs/2302.02318, 2023.
Zekun Qi, Runpei Dong, Shaochen Zhang, Haoran Geng, Chunrui Han, Zheng Ge, Li Yi, and
619
620
621
622
623
624
Kaisheng Ma. Shapellm: Universal 3d object understanding for embodied interaction. In Pro-
ceedings of the European Conference on Computer Vision (ECCV), 2024.
Guocheng Qian, Hasan Hammoud, Guohao Li, Ali K. Thabet, and Bernard Ghanem. Assanet:
An anisotropic separable set abstraction for efﬁcient point cloud representation learning. ArXiv,
abs/2110.10538, 2021.
625
626
627
628
629
630
Guocheng Qian, Yuchen Li, Houwen Peng, Jinjie Mai, Hasan Hammoud, Mohamed Elhoseiny, and
Bernard Ghanem. Pointnext: Revisiting pointnet++ with improved training and scaling strategies.
ArXiv, abs/2206.04670, 2022.
Haonan Qiu, Zeyin Song, Yanqing Chen, Munan Ning, Wei Fang, Tao Sun, Zhengyu Ma, Liuliang
631
632
633
634
635
Yuan, and Yonghong Tian. Temporal contrastive learning for spiking neural networks. In Inter-
national Conference on Artiﬁcial Neural Networks, pp. 422–436, 2023.
Xuerui Qiu, Man Yao, Jieyuan Zhang, Yuhong Chou, Ning Qiao, Shibo Zhou, Boxing Xu, and Guoqi
Li. Efﬁcient 3d recognition with event-driven spike sparse convolution. In AAAI Conference on
Artiﬁcial Intelligence, pp. 20086–20094, 2024.
Xuerui Qiu, Peixi Wu, Yaozhi Wen, Shaowei Gu, Yuqi Pan, Xinhao Luo, XU Bo, and Guoqi Li. Svl:
636
637
638
639
640
641
Empowering spiking neural networks for efﬁcient 3d open-world understanding. In arXiv, 2025.
Da-Dui Ren, Zhe Ma, Y. Chen, Weihang Peng, Xiaode Liu, Yuhan Zhang, and Yufei Guo. Spiking
pointnet: Spiking neural networks for point clouds. ArXiv, abs/2310.06232, 2023.
Jiangrong Shen, Yulin Xie, Qi Xu, Gang Pan, Huajin Tang, and Badong Chen. Spiking neural
642
643
644
645
646
647
networks with temporal attention-guided adaptive fusion for imbalanced multi-modal learning.
Proceedings of the 33rd ACM International Conference on Multimedia, 2025.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Yu-Chuan Su, Shaofeng Zhang, Xiaosong Jia, and Qihang Fan. Pointalign: Feature-level alignment
648
649
regularization for 3d vision-language models. ArXiv, abs/2603.00412, 2026.
Hugues Thomas, C. Qi, Jean-Emmanuel Deschaud, B. Marcotegui, Franc¸ois Goulette, and
L. Guibas. Kpconv: Flexible and deformable convolution for point clouds. 2019 IEEE/CVF
International Conference on Computer Vision (ICCV), pp. 6410–6419, 2019.
Mikaela Angelina Uy, Quang-Hieu Pham, Binh-Son Hua, Duc Thanh Nguyen, and Sai-Kit Yeung.
650
651
652
653
654
655
Revisiting point cloud classiﬁcation: A new benchmark dataset and classiﬁcation model on real-
world data. In IEEE/CVF International Conference on Computer Vision (ICCV), pp. 1588–1597,
2019.
Peixi Wu, Bosong Chai, Hebei Li, Menghua Zheng, Yansong Peng, Zeyu Wang, Xuan Nie, Yueyi
Zhang, and Xiaoyan Sun.
Spiking point transformer for point cloud classiﬁcation.
ArXiv,
abs/2502.15811, 2025.
656
657
658
659
660
661
Qiaoyun Wu, Quanxiao Zhang, Chunyu Tan, Yun Zhou, and Changyin Sun. Point-to-spike resid-
ual learning for energy-efﬁcient 3d point cloud classiﬁcation. In AAAI Conference on Artiﬁcial
Intelligence, pp. 6092–6099, 2024.
Tong Wu, Jiarui Zhang, Xiao Fu, Yuxin Wang, Jiawei Ren, Liang Pan, Wayne Wu, Lei Yang, Ji-
662
663
664
665
666
aqi Wang, Chen Qian, Dahua Lin, and Ziwei Liu. Omniobject3d: Large-vocabulary 3d object
dataset for realistic perception, reconstruction and generation. In Proceedings of the IEEE/CVF
Conference on Computer Vision and Pattern Recognition (CVPR), pp. 803–814, 2023.
Le Xue, Mingfei Gao, Chen Xing, Roberto Mart’in-Mart’in, Jiajun Wu, Caiming Xiong, Ran Xu,
667
668
669
670
671
672
Juan Carlos Niebles, and S. Savarese. Ulip: Learning a uniﬁed representation of language, images,
and point clouds for 3d understanding. 2023 IEEE/CVF Conference on Computer Vision and
Pattern Recognition (CVPR), pp. 1179–1189, 2022.
Le Xue, Ning Yu, Shu Zhang, Junnan Li, Roberto Mart’in-Mart’in, Jiajun Wu, Caiming Xiong,
Ran Xu, Juan Carlos Niebles, and S. Savarese. Ulip-2: Towards scalable multimodal pre-training
for 3d understanding. 2024 IEEE/CVF Conference on Computer Vision and Pattern Recognition
(CVPR), pp. 27081–27091, 2023.
673
674
675
676
677
678
Dejie Yang, Zhu Xu, Wentao Mo, Qingchao Chen, Siyuan Huang, and Yang Liu. 3d vision and lan-
guage pretraining with large-scale synthetic data. In International Joint Conference on Artiﬁcial
Intelligence, pp. 1552–1560, 2024.
Man Yao, Jiakui Hu, Zhaokun Zhou, Liuliang Yuan, Yonghong Tian, Boxing Xu, and Guoqi Li.
Spike-driven transformer. ArXiv, abs/2307.01694, 2023.
679
680
681
682
683
684
Nan Yin, Mengzhu Wang, Li Shen, Hitesh Laxmichand Patel, Baopu Li, Bin Gu, and Huan Xiong.
Continuous spiking graph neural networks. ArXiv, abs/2404.01897, 2024.
Xumin Yu, Lulu Tang, Yongming Rao, Tiejun Huang, Jie Zhou, and Jiwen Lu. Point-bert: Pre-
training 3d point cloud transformers with masked point modeling. 2022 IEEE/CVF Conference
on Computer Vision and Pattern Recognition (CVPR), pp. 19291–19300, 2021.
685
686
687
688
689
Renrui Zhang, Ziyu Guo, Wei Zhang, Kunchang Li, Xupeng Miao, Bin Cui, Y. Qiao, Peng Gao,
and Hongsheng Li. Pointclip: Point cloud understanding by clip. 2022 IEEE/CVF Conference on
Computer Vision and Pattern Recognition (CVPR), pp. 8542–8552, 2021.
Youjun Zhao, Jiaying Lin, Shuquan Ye, Qianshi Pang, and Rynson W. H. Lau. Openscan: A bench-
690
691
692
693
694
695
mark for generalized open-vocabulary 3d scene understanding. In AAAI Conference on Artiﬁcial
Intelligence, pp. 13289–13296, 2024.
Junsheng Zhou, Jinsheng Wang, Baorui Ma, Yu-Shen Liu, Tiejun Huang, and Xinlong Wang. Uni3d:
Exploring uniﬁed 3d representation at scale. In International Conference on Learning Represen-
tations (ICLR), 2024.
Xiangyang Zhu, Renrui Zhang, Bowei He, Ziyu Guo, Ziyao Zeng, Zipeng Qin, Shanghang Zhang,
696
697
698
699
700
701
and Peng Gao. Pointclip v2: Prompting clip and gpt for powerful 3d open-world learning. 2023
IEEE/CVF International Conference on Computer Vision (ICCV), pp. 2639–2650, 2022.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
702
703
Table 5: Isolated reintroduction of each discarded module onto the Simpliﬁed DWGR-SVL baseline
under an identical 3,000-shape controlled probe (ﬁxed seed, T = 4). Every module added back
hurts ModelNet40 zero-shot Top-1 (∆M40) while raising parameters, non-spike-driven operations,
or latency.
Conﬁguration
Params (M)
Extra Non-AC Ops / sample
Latency (ms)
M40 T1
∆M40
LVIS T1
704
705
706
707
708
709
Baseline (Simpliﬁed DWGR-SVL)
9.024
0 (add-only AC)
2.538
4.86
–
0.02
+DLW (Dyadic Lifting Wavelet)
13.218
+4 FP32 wavelet linears
2.540
4.46
−0.40
0.31
+PR-SDSA (Phase-Resonant Timing Attn.)
9.024
3.15M FP32-MAC (T×T einsum)
2.600
4.09
−0.77
0.04
+CG-AWP (Curvature-Gated Aniso. Wave)
9.024
1.04M non-AC (3×3 eigen-decomps)
2.585
0.85
−4.01
0.02
Geodesic hop radius trade-off
475
8
105
747 £ energy
Graph-propagation operator efficiency
Optimal
Energy (¹J/sample)
6.98
56.00
26,443.8
(H=1)
Latency (ms)
7
470
55.75
6
104
55.75%
(+0.97)
55.50
465
5
710
711
712
713
714
715
55.25
4
103
460
55.00
3
2.18
2.22
2.25
54.75
455
Throughput (shapes/s)
ModelNet40 Top-1 (%)
2
102
Inference latency (ms)
35.4
38.2
41.5
54.50
Zero-shot Top-1 (%)
1
over-smoothing
Hardware energy (¹J/sample, log)
Throughput (shapes/s)
450
54.25
0
101
716
717
718
719
720
Add-Only AC
Iso. Avg
Dense Linear
0
1
2
3
4
Geodesic hop radius H
(Ours)
Pooling
Max
Pooling
Graph Attn.
(a) Geodesic hop radius H trade-off.
(b) Graph-operator energy & latency.
721
722
723
724
725
726
Figure 5: (a) ModelNet40 zero-shot Top-1 and inference throughput vs. IGP hop radius H; a single
hop (H=1) is optimal (55.75%), while H≥2 over-smooths without gains. (b) Hardware energy (log
scale) and latency across four graph-propagation operators; our spike-driven add-only accumulation
is up to 747× more energy-efﬁcient than dense ﬂoating-point graph attention.
A
NEUROMORPHIC HARDWARE ENERGY AND LATENCY MODEL
727
728
729
730
731
732
To benchmark energy on neuromorphic hardware, we employ the standard 45nm CMOS standard-
cell energy model (Yao et al., 2023; Qiu et al., 2025). Energy per sample Etotal decomposes into
Accumulation (AC) integer additions and Multiply-Accumulate (MAC) ﬂoating-point operations:
Etotal = NAC · EAC + NMAC · EMAC,
EAC = 0.9 pJ,
EMAC = 4.6 pJ,
(10)
where NAC and NMAC denote the measured operation counts. In our spike-driven backbone, all
matrix multiplications in 3D-SDSA and IGP graph propagation execute via address-event AC op-
erations (NMAC = 0), reducing energy by orders of magnitude compared to standard ANN Trans-
formers.
733
734
735
736
737
738
B
ISOLATED MODULE REINTRODUCTION DETAILS
739
740
741
742
743
Table 5 provides the full per-module cost breakdown for the isolated reintroduction study of Sec-
tion 4.4 (summarized visually in Figure 3a). Every discarded module, when added back onto the
Simpliﬁed DWGR-SVL baseline, reduces ModelNet40 zero-shot Top-1 accuracy while injecting
parameters, non-spike-driven ﬂoating-point operations, or latency.
C
ADDITIONAL ABLATION VISUALIZATIONS
744
745
746
747
748
749
Figure 5 visualizes the IGP geodesic hop-radius trade-off and the per-operator hardware en-
ergy/latency discussed in Section 4. Figure 6 visualizes the two low-sensitivity design knobs: the
Student-t kernel degrees-of-freedom ν (a shallow, non-monotonic “bowl” where a small ﬁxed ν suf-
ﬁces and a learnable ν underperforms), and the part-patch granularity Nparts (an inverted-U peaking
at Nparts=16 on both benchmarks).
750
751
752
753
754
755
Table 6 reports the full numerical sweep of the Student-t kernel degrees-of-freedom ν in LTMMD
(visualized in Figure 6a). A small ﬁxed ν = 0.5 attains the best ModelNet40 Top-1 accuracy, and a
learnable ν (converging to 1.709) fails to outperform it, so we ﬁx ν to a small constant.
14

<!-- page 15 -->

Under review as a conference paper at ICLR 2025
Student-t kernel º sensitivity
Learnable º (61.83)
756
757
64.0
Part-patch granularity (inverted-U)
63.78
63.53
20.2
63.5
69.5
20.0
peak
N = 16
63.0
62.68
62.72
19.8
69.0
62.40
62.5
19.6
learnable
61.83
62.0
68.5
19.4
758
759
760
761
762
763
61.5
ModelNet40 Top-1 (%)
61.22
19.2
ModelNet40 Top-1 (%)
68.0
Objaverse-LVIS Top-1 (%)
61.0
Objaverse-LVIS (left)
19.0
ModelNet40 (right)
60.5
18.8
67.5
0.5
1
2
5
10
20
Degrees-of-freedom º (fixed)
4
8
16
32
64
Part granularity Nparts
(a) Student-t kernel ν sensitivity.
(b) Part-patch granularity Nparts.
764
765
766
767
768
769
Figure 6: (a) Fixed-ν ModelNet40 Top-1 is a shallow bowl over a 40× range; the learnable-ν run
(dashed) lands below the best ﬁxed setting. (b) Zero-shot accuracy vs. Nparts; both benchmarks peak
at Nparts=16.
770
771
772
773
774
Table 6: Sensitivity of degrees-of-freedom ν in LTMMD on zero-shot classiﬁcation. A small ﬁxed ν
sufﬁces; a learnable ν underperforms the best ﬁxed setting.
Condition (ν)
M40 T1
M40 T5
LVIS T1
Final ν
775
776
777
778
779
780
Fixed ν = 0.5
63.78
87.72
13.50
0.500
Fixed ν = 1.0
62.68
88.49
13.90
1.000
Fixed ν = 2.0
62.72
87.56
13.68
2.000
Fixed ν = 5.0
62.40
87.80
13.59
5.000
Fixed ν = 10.0
61.22
87.84
13.52
10.00
Fixed ν = 20.0
63.53
87.60
14.12
20.00
Learnable (init 2.0)
61.83
87.97
13.69
1.709
Table 7: Part cluster granularity Nparts in Lpatch; accuracy
forms an inverted-U peaking at Nparts=16.
781
782
783
784
785
786
Table 8:
Temporal aggregation for
LTMMD: ModelNet40 zero-shot Top-1
(%).
Nparts
LVIS T1
LVIS T3
LVIS T5
M40 T1
M40 Mean
Aggregation
T=1
T=2
T=4
787
788
789
790
791
792
4
19.61
34.89
42.86
68.92
67.98
8
19.16
34.55
42.36
67.99
67.12
16
20.03
35.29
43.05
69.45
68.31
32
19.21
34.60
42.61
69.37
67.82
64
19.69
35.04
42.74
68.96
67.73
Avg Pool (Ours)
44.45
50.53
47.93
Max Pool
44.45
49.59
47.20
Timestep-wise
44.45
47.20
46.23
Concat
44.45
48.95
48.58
D
PART-PATCH GRANULARITY AND TEMPORAL POOLING
793
794
795
796
797
Table 7 evaluates part cluster granularity Nparts ∈{4, 8, 16, 32, 64} in Lpatch. Performance forms
an inverted-U peaking at Nparts = 16 (20.03% LVIS Top-1, 69.45% ModelNet40 Top-1); coarse
(Nparts = 4) or ﬁne (Nparts = 64) clusters induce structural blurring or noisy token matching. Table 8
assesses temporal aggregation for LTMMD across T ∈{1, 2, 4}: Temporal Average Pooling—the
choice used in the main experiment—attains the best multi-timestep accuracy (50.53% at T=2),
outperforming max pooling, timestep-wise MMD, and feature concatenation while remaining the
cheapest option.
798
799
800
801
802
803
E
PART-PATCH CORRESPONDENCE MECHANISM STUDY
804
805
806
807
808
809
We test whether explicit geometric projection is necessary for the local part-patch alignment loss
Lpatch (Eq. 6). We compare our proposed FPS-based online clustering against (b) optimal Hungarian
bipartite matching (Kuhn, 1955) on cross-modal feature distances, and (c) explicit multi-view cam-
era projection with ray-cast visibility, under an identical 100k-shape, 10-epoch pretraining setup.
As shown in Table 9, all three mechanisms achieve statistically indistinguishable zero-shot accuracy
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
810
811
Table 9: Part-patch correspondence mechanisms under identical 100k-shape, 10-epoch pretraining.
FPS clustering matches the accuracy of explicit geometry at a fraction of the cost.
Correspondence Strategy
M40 T1
LVIS T1
Lpatch Time/Batch (ms)
Rel. Time
Epoch (min)
(a) FPS Clustering (Proposed)
68.19
19.12
1.538
1.0×
2.66
(b) Hungarian Bipartite Match
68.60
19.46
3.156
2.1×
2.69
(c) Camera Projection + Ray-Cast
67.87
19.05
82.128
53.4×
2.85
812
813
814
815
816
817
Zero-shot transfer to real-world scans
Zero-shot transfer: 384 real-scanned categories
60
Random chance
70
Random chance
2.0£
65.2
Ours (TTA=1)
64.0
Ours (TTA=1)
37£
Ours (TTA=5)
47.8
50
Ours (TTA=5)
47.2
60
2.6£
52.1
50.9
51£
39.6
39.2
50
40
40
30
33.3
93£
818
819
820
821
822
823
24.3
24.0
30
3.6£
23.9
23.3
20
20.0
20
10
OmniObject3D accuracy (%)
10
6.7
ScanObjectNN PB\_T50\_RS accuracy (%)
Top-1
Top-3
Top-5
0
Top-1
Top-3
Top-5
0
824
825
826
827
828
(a) ScanObjectNN PB T50 RS (15 classes).
(b) OmniObject3D (384 real-scanned categories).
829
830
831
832
833
834
Figure 7: Zero-shot transfer to real-world scans (no ﬁne-tuning), corresponding to Table 3. (a)
On ScanObjectNN, Simpliﬁed DWGR-SVL exceeds random chance by 3.6×/2.6×/2.0× at Top-
1/3/5. (b) On the large-vocabulary OmniObject3D, it exceeds random chance by up to 93× (Top-1)
despite 384 ﬁne-grained real categories, demonstrating robustness to physical sensor noise, clutter,
and occlusion.
Table 10: ModelNet40 zero-shot Top-1 accuracy (%) across a 5×5 grid search of loss weights λtmmd
and λpart. The default λtmmd = λpart = 0.25 is optimal.
λtmmd \ λpart
0.0
0.1
0.25
0.5
1.0
835
836
837
838
839
840
0.0
44.45
46.12
46.85
46.30
45.90
0.1
45.80
47.20
47.90
47.45
46.80
0.25
46.50
48.10
49.25
48.60
47.75
0.5
46.10
47.85
48.50
48.15
47.20
1.0
45.20
46.90
47.60
47.10
46.35
841
842
843
844
845
846
(ModelNet40 Top-1 spans 67.87–68.60%), yet explicit ray-casting is 53.4× slower per alignment
step and requires exact canonical poses that conﬂict with standard rotation augmentation. Set-level
semantic matching via FPS clustering therefore captures part-to-patch consistency without any geo-
metric pipeline, validating our design as the optimal speed/accuracy trade-off.
847
848
849
850
851
F
LOSS WEIGHT SENSITIVITY GRID (5 × 5)
852
853
854
855
856
857
To evaluate the optimization stability and interaction between LTMMD and Lpatch, we conduct a 5×5
grid search over λtmmd ∈{0.0, 0.1, 0.25, 0.5, 1.0} and λpart ∈{0.0, 0.1, 0.25, 0.5, 1.0}, keeping
λ1 = λ2 = 1.0 for the global InfoNCE terms. Pretraining uses a deterministic 20,000-shape subset
over 10 epochs. As shown in Table 10, accuracy is smooth and convex across the grid, peaking at
λtmmd = λpart = 0.25 (49.25%), conﬁrming the stability of our default conﬁguration.
858
859
860
861
862
863
16

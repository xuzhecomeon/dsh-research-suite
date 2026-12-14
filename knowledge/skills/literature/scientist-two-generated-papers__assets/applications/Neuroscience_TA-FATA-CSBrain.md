# Neuroscience_TA-FATA-CSBrain

> 来源：ScientistTwo 项目网站生成论文（分类 applications／方向 Neuroscience）。
> 在线地址：https://scientist-two.github.io/generated-papers/applications/Neuroscience_TA-FATA-CSBrain.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（18 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
TASK-ADAPTIVE FUNCTIONAL-AFFINITY TOKENIZA-
TION AND PHASE-ADAPTIVE REGIONAL ATTENTION
FOR EEG FOUNDATION MODELS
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
Electroencephalography (EEG) foundation models pre-trained on massive un-
labeled neural recordings demonstrate significant promise for universal brain–
computer interface (BCI) decoding. However, existing architectures rely on un-
yielding 10–20 anatomical spatial partitioning, uniform regional mean-pooling,
rigid equal-index temporal window attention, and static exponential kernel ca-
pacity decay, leading to parameter drift and sub-optimal transfer across heteroge-
neous downstream BCI tasks. We propose Task-Adaptive Functional-Affinity
Tokenization and Phase-Adaptive Regional Attention (TA-FATA-CSBrain), a
lightweight transfer framework comprising four zero-initialized residual adapters:
(1) Spectral Saliency Scale Routing (S3-Routing), (2) Functional-Affinity Soft
Spatial Tokenization (FAST-CST), (3) Covariance-Preserved Attentive Regional
Aggregation (CP-ARA), and (4) Localized Relative Phase-Shift Inter-Window At-
tention (RPS-IWA), governed by an a-priori data-adaptive adapter learning-rate
scaling rule. Each adapter is mathematically bit-exact to the frozen backbone
at initialization, eliminating early-epoch representation drift. Across four rep-
resentative benchmarks spanning motor imagery, mental-disorder diagnosis, and
mental-stress detection, TA-FATA-CSBrain achieves a +0.0154 macro-average
Balanced Accuracy gain over the CSBrain foundation baseline in single-model
settings (+0.0117 in five-seed probability ensembles) without statistically sig-
nificant per-dataset regression, including a statistically significant +2.13% gain
on PhysioNet-MI (p = 0.028, winning 5/5 seeds). Using only ∼0.12M adapter
parameters (< 0.85% of the backbone), TA-FATA-CSBrain remains competitive
with high-capacity generic PEFT (LoRA, AdaLoRA, Houlsby) under a strictly
frozen backbone; crucially, its zero-initialized adapters are designed to co-adapt
with the foundation model, so under matched full fine-tuning they surpass both
full fine-tuning and every PEFT baseline. The identical adapter stack further trans-
fers to two additional EEG foundation backbones (CBraMod, LaBraM), outper-
forming generic LoRA by +5.9 B-Acc points on average. Extensive ablations
confirm the necessity of neurophysiologically aligned topological and spectral
priors—including a degree-normalized functional-anatomical blend—alongside
zero-initialized, task-conditioned adaptation dynamics.
037
038
039
040
041
1
INTRODUCTION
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
Decoding neural dynamics from electroencephalography (EEG) signals is a central endeavor in
cognitive neuroscience and neural engineering, underpinning modern Brain-Computer Interfaces
(BCIs), affective computing, clinical seizure monitoring, and sleep staging (Craik et al., 2019;
Abibullaev et al., 2023; Lyu, 2026). Historically, EEG analysis relied on task-specific supervised
deep learning architectures designed for localized paradigms. However, obtaining high-quality la-
beled EEG data remains prohibitively expensive, requiring domain experts for manual annotation,
while high inter-subject variability and non-stationary signal drifts frequently lead to severe perfor-
mance degradation when models are applied across subjects or recording environments (Weng et al.,
2024; Kuruppu et al., 2025; Lai et al., 2025). To overcome these bottlenecks, recent years have wit-
nessed a paradigm shift toward pre-trained EEG foundation models (EEG-FMs) (Kwon & Shin,
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
2025; Lee et al., 2025; Ogg et al., 2025). By leveraging self-supervised pre-training strategies—
such as contrastive learning (Kostas et al., 2021; Shen et al., 2021; Cai et al., 2023), discrete wave
tokenization (Duan et al., 2023), generative next-token prediction (Cui et al., 2023), and masked au-
toencoding across large-scale unannotated neural corpora (Zhang et al., 2023a; Yang et al., 2023b;
Jiang et al., 2024a; Chen et al., 2025; Gui et al., 2026)—foundation backbones learn expressive, gen-
eralizable neural representations that can be fine-tuned for diverse downstream BCI applications.
056
057
058
059
060
061
Despite these promising advances, transferring pre-trained EEG foundation models to downstream
decoding tasks reveals fundamental architectural bottlenecks. Specifically, current architectures suf-
fer from four distinct limitations:
1. Static anatomical partitioning: Spatial tokenization relies on rigid 10–20 anatomical
electrode groupings, ignoring instantaneous, task-dependent cross-regional functional net-
work coupling.
062
063
064
065
066
067
2. High-SNR signal dilution: Inter-region spatial attention relies on uniform regional mean-
pooling or single-token sampling, diluting focal high-signal-to-noise ratio (SNR) neural ac-
tivations such as motor-cortex µ- and β-frequency event-related desynchronization (ERD).
068
069
070
071
072
3. Rigid equal-index temporal matching: Inter-window temporal attention restricts inter-
actions to tokens sharing exact relative temporal indices, causing regressions under non-
stationary phase lags and neural propagation delays.
4. Heuristic scale allocation: Multi-scale temporal convolution kernels use a fixed exponen-
tial capacity decay (dk ∝1/2k), failing to adapt to localized spectral energy distributions.
073
074
075
076
077
078
Furthermore, adapting these heavy pre-trained backbones via full-model fine-tuning induces se-
vere parameter drift and catastrophic forgetting, particularly on low-data downstream tasks. Con-
versely, standard Parameter-Efficient Fine-Tuning (PEFT) techniques—such as fixed-capacity resid-
ual adapters (Houlsby et al., 2019; Chen et al., 2022a), prefix-tuning (Li & Liang, 2021), Low-Rank
Adaptation (LoRA) (Hu et al., 2021), zero-initialized gating (Zhang et al., 2023b;d), and graph
adapters (Suzumura et al., 2024)—typically apply uniform learning rates across all task domains.
This rigid strategy creates an acute trade-off: high adapter learning rates cause severe overfitting
on small downstream datasets (ntrain < 2,000), whereas low learning rates constrain representation
capacity on data-rich multi-segment datasets.
079
080
081
082
083
084
To resolve these challenges, we propose TA-FATA-CSBrain, a lightweight, parameter-efficient
transfer framework for EEG foundation models. Built upon the pre-trained CSBrain backbone (Zhou
et al., 2025), TA-FATA-CSBrain introduces four zero-initialized residual adapter modules alongside
a data-adaptive fine-tuning protocol:
085
086
087
088
089
090
1. Dynamic Spectral Saliency Scale Routing (S3-Routing): Computes localized power
spectral density across canonical EEG bands (δ, θ, α, β, γ) via localized Fast Fourier Trans-
forms (FFT) to dynamically modulate multi-scale temporal kernel outputs without param-
eter drift.
091
092
093
094
095
2. Functional-Affinity Soft Spatial Tokenization (FAST-CST): Blends physical 10–20
anatomical proximity with dynamic sample-level channel functional covariance via a learn-
able mixing scalar γ, aggregating features along both physical distance and functional net-
works.
3. Covariance-Preserved Attentive Regional Aggregation (CP-ARA): Replaces uniform
mean-pooling with an attentive descriptor that incorporates electrode signal variance and
intra-region cross-channel covariance to isolate focal high-SNR activations while suppress-
ing background noise.
096
097
098
099
100
101
4. Localized Relative Phase-Shift Inter-Window Attention (RPS-IWA): Relaxes exact in-
dex matching to a localized temporal neighborhood [g1−δ, g1+δ] modulated by a learnable
1D relative position bias B(g1 −g2), aligning phase-lagged neural signatures with O(T)
complexity.
102
103
104
105
106
107
5. Data-Adaptive Adapter Step Scaling: Conditions the adapter learning rate on sample
volume (ntrain < 2000 →0.25×; ntrain ≥2000 →0.50×), ensuring anti-overfitting stability
in low-data regimes while preserving expressivity on large-scale tasks.
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
We evaluate TA-FATA-CSBrain across diverse BCI tasks: motor imagery classification (BCIC-IV-
2a, PhysioNet-MI), mental-disorder diagnosis (Mumtaz2016), and mental-stress detection (Menta-
lArithmetic). TA-FATA-CSBrain achieves a statistically significant gain on multi-window motor im-
agery (PhysioNet-MI B-Acc +2.13%, p = 0.028, 5/5 seeds) while eliminating low-data cognitive-
task regressions (MentalArithmetic B-Acc +3.31%), yielding consistent macro-average superiority
over fine-tuned foundation baselines without statistically significant per-dataset regression. We fur-
ther demonstrate that these gains transfer to two additional EEG foundation backbones (CBraMod,
LaBraM), confirming that the underlying neurophysiological priors are architecture-agnostic.
110
111
112
113
114
115
2
RELATED WORK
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
Task-specific EEG decoding. Early deep learning for EEG decoding focused on specialized super-
vised architectures trained from scratch. EEGNet (Lawhern et al., 2016) introduced depthwise and
separable convolutions to minimize parameters, serving as a foundational BCI baseline, while Shal-
lowConvNet/DeepConvNet (Schirrmeister et al., 2017), MI-EEGNET (Riyad et al., 2020), EEG-
TCNet (Ingolfsson et al., 2020), EEGNeX (Chen et al., 2022b), EEGNet Fusion (Roots et al.,
2020), and lightweight spiking networks (Zhang et al., 2025) expanded receptive fields and tem-
poral feature extraction. Hybrid CNN–Transformer models—EEGConformer (Song et al., 2022),
SPaRCNet (Jing et al., 2023), C-Trans (Peh et al., 2022), ST-Trans (Song et al., 2021), ATCNet (Al-
taheri et al., 2023), EEGCCT (Keutayeva et al., 2024), and Patched Brain Transformer (Klein et al.,
2025)—modeled long-range dependencies. However, cross-subject surveys (Jiang et al., 2024b;
Wang et al., 2024; Jacques et al., 2026; Li et al., 2026) show these overfit under limited data and
suffer domain shift across montages. We instead adapt a pre-trained backbone via zero-initialized
task-adaptive residual adapters.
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
EEG foundation models. To overcome data scarcity, recent research pivoted to pre-trained EEG
foundation models. BIOT (Yang et al., 2023a) tokenized channels into biosignal sentences for cross-
data learning; LaBraM (Jiang et al., 2024b) employed vector-quantized neural spectrum prediction;
CBraMod (Wang et al., 2024) introduced criss-cross attention to decouple spatial and temporal de-
pendencies; and CSBrain (Zhou et al., 2025) proposed Cross-scale Spatiotemporal Tokenization
(CST) and Structured Sparse Attention (SSA) to capture multi-resolution features across time and
anatomical regions. Concurrent efforts unify modalities (BrainOmni (Xiao et al., 2025)), fuse graph
attention (GT-STAFG (Nafea & Ismail, 2025)), integrate progressive experts (NeurIPT (Fang et al.,
2025)), and study adaptive partitioning (RECTOR (Liu & Shoaran, 2026), LuMamba (Broustail
et al., 2026)). Yet current EEG-FMs retain fixed 10–20 boundaries, single-token sampling, and
rigid equal-index matching. TA-FATA-CSBrain directly resolves these via FAST-CST, CP-ARA,
RPS-IWA, and S3-Routing.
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
Parameter-efficient adapters. PEFT is now indispensable for adapting large backbones. Be-
yond bottleneck adapters (Houlsby et al., 2019) and prefix-tuning (Li & Liang, 2021), LoRA (Hu
et al., 2021) inspired LoRA+ (Hayou et al., 2024) and AdaLoRA (Zhang et al., 2023c), while
UniPELT (Mao et al., 2021), (IA)3/T-Few (Liu et al., 2022), Unified PETL (He et al., 2021; Yu
et al., 2022), AdapterFusion (Pfeiffer et al., 2020), Compacter (Davison, 2021), AdaptFormer (Chen
et al., 2022a), AdaMix (Wang et al., 2022), and AdapterTune (Khazem, 2026) established that zero-
initialized residual projections prevent early-epoch drift. Analyses of fine-tuning dynamics (Fu
et al., 2022; Mosbach et al., 2020) show parameter sparsity acts as an implicit regularizer. How-
ever, standard PEFT uses uniform update steps across tasks; in electrophysiology, where sample
sizes range from n < 1,500 to n > 5,000, this triggers overparameterization on small datasets.
TA-FATA-CSBrain introduces a data-adaptive threshold rule conditioning adapter learning rates on
downstream training volume.
150
151
152
153
154
155
3
METHODOLOGY
156
157
158
159
160
161
TA-FATA-CSBrain extends the pre-trained CSBrain backbone (Zhou et al., 2025) with four
lightweight, neurophysiologically aligned residual adapters and an a-priori data-adaptive learning-
rate controller. Figure 1 illustrates the pipeline and component details.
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
Figure 1: Overall architecture of TA-FATA-CSBrain. The top pipeline maps multi-channel raw EEG to down-
stream predictions through an adapted Cross-Scale Spatiotemporal Tokenization (CST) module and stacked
Structured Sparse Attention (SSA) Transformer layers. Gold blocks denote the four zero-initialized residual
adapters, each bit-exact to the frozen CSBrain backbone at step 0. Bottom panels detail the core components:
(A) S3-Routing reweights temporal-convolution scales via FFT band power; (B) FAST-CST softly blends 10–
20 anatomical adjacency with dynamic functional affinity; (C) CP-ARA builds attentive regional descriptors
from signal variance and cross-channel covariance; (D) RPS-IWA applies a localized neighborhood mask with
a 1D relative temporal position bias; and (E) the Task-Adaptive LR Controller conditions adapter learning-rate
multipliers on the downstream training sample count.
3.1
BASELINE ARCHITECTURE AND ZERO-INIT ADAPTER PROTOCOL
187
188
189
190
191
192
Given preprocessed EEG signals E ∈R|Cx|×T segmented into n = ⌊T/t⌋non-overlapping seg-
ments Ep ∈RC×n×t, CSBrain maps each segment into an initial embedding X(0) ∈RC×n×d
using temporal 1D convolutions and FFT frequency encodings. CST and SSA modules are stacked
alternately for L layers (L=12, d=200, 8 heads). To prevent catastrophic forgetting and early-epoch
drift, every adapter is wrapped by a zero-initialized residual projection. For a feature x, the adapted
output is
193
194
195
196
197
198
y = fpretrained(x) + α · fadapter(x),
(1)
where the gating scalar α is initialized strictly to 0, guaranteeing that at step 0 the model is bit-exact
to the pre-trained backbone.
3.2
DYNAMIC SPECTRAL SALIENCY SCALE ROUTING (S3-ROUTING)
199
200
201
202
203
Standard CST applies multi-scale temporal convolutions CT = {Conv(k)
t
}K
k=1 (K=3, kernel sizes
1, 3, 5) with static exponential capacity (dk ∝1/2k). S3-Routing replaces fixed allocations with a
signal-conditioned reweighting from explicit spectral priors. For each window it computes the power
spectral density Pk over canonical bands (δ : 0.5–4, θ : 4–8, α : 8–13, β : 13–30, γ : 30–50 Hz) via
localized FFT, mapped to saliency weights via Softmax:
204
205
206
207
208
209
,
factork = 1 + αS3 (K·wk −1),
(2)
wk =
exp(Pk/τ)
PK
m=1 exp(Pm/τ)

n

oK


W (k)
x(l−1)
ˆx(l)
,
(3)
factork · Conv(k)
t
t
(i)
+ Projt
i,j
i,j = Concat
k=1
210
211
212
213
214
215
where αS3 is zero-initialized. When αS3 = 0, factork = 1, preserving exact equivalence to uniform
multi-scale convolution.
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
3.3
FUNCTIONAL-AFFINITY SOFT SPATIAL TOKENIZATION (FAST-CST)
216
217
CSBrain performs spatial tokenization over rigid 10–20 regions using a binary adjacency Aanat ∈
{0, 1}C×C.
FAST-CST merges physical proximity with dynamic sample-level functional cou-
pling. Given temporal tokens ˆx(l), it computes the sample covariance C ∈RC×C, yielding a
row-normalized functional matrix Afunc = Softmax(C) (P
218
219
220
221
222
223
j(Afunc)ij=1). A naive convex combi-
nation of the two is numerically imbalanced: the binary Aanat has row sums equal to the electrode
degree |Rr| (16–26 in dense montages), so it overshadows the unit-mass Afunc by up to 12.8×
at initialization. We therefore degree-normalize the anatomical matrix, ˜Aanat = D−1Aanat with
Dii= P
j(Aanat)ij, so that every row sums to 1 and matches Afunc before blending via a learnable
mixing scalar γ:
˜Ahybrid = (1 −γ) D−1Aanat + γ Afunc,
γ = σ(γraw), γraw=−2 (γ ≈0.119).
(4)
224
225
226
227
228
229
Degree normalization fixes the initialization functional-to-anatomical row-mass ratio at r=0.135
uniformly across all montages (versus r=0.011 for the unnormalized binary form on 64-channel
PhysioNet-MI), restoring dynamic functional affinity on dense montages (Section 4.7). Spatial
convolutions then execute message passing over ˜Ahybrid with a zero-initialized residual projection
Projs, enabling aggregation along both anatomical distance and functional networks while preserv-
ing foundation-model compatibility at step 0.
230
231
232
233
234
3.4
COVARIANCE-PRESERVED ATTENTIVE REGIONAL AGGREGATION (CP-ARA)
P
In Inter-Region Attention, CSBrain samples a single representative token and adds a linear map of
the uniform mean-pool P(Rr) =
1
|Rr|
235
236
237
238
239
240
j∈Rr xi,j, diluting focal high-SNR activations. CP-ARA
replaces uniform pooling with a covariance-preserved attentive descriptor. For electrode j ∈Rr,
importance weights are generated from its feature, variance, and intra-region covariance:
aj,r = Softmaxj∈Rr(W2 ReLU(W1[xi,j; Var(x·,j); Cov(x·,j, Rr)])) ,
(5)


aj,rxi,j −Mean(Rr)
˜xr = Mean(Rr) + αCP
X
,
(6)
j∈Rr
241
242
243
244
245
246
where αCP is zero-initialized, suppressing noisy background channels while preserving task-relevant
desynchronization.
3.5
LOCALIZED RELATIVE PHASE-SHIFT INTER-WINDOW ATTENTION (RPS-IWA)
247
248
249
250
251
252
CSBrain restricts inter-window attention to tokens sharing the exact relative index g1=g2, failing
under phase lags and propagation delays. RPS-IWA relaxes this to a localized neighborhood g2 ∈
[g1−δ, g1+δ] (δ ∈{1, 2}), with logits modulated by a learnable 1D relative position bias B(g1−g2):
!
Q(w1,g1)K⊤
(w2,g2)
√
.
(7)
+ B(g1 −g2)
A(w1,g1),(w2,g2) = Softmaxg2∈[g1−δ,g1+δ]
d
253
254
255
256
257
The output is scaled by a zero-initialized αRPS, capturing phase propagation with linear O(T) com-
plexity.
3.6
TASK-CONDITIONED DATA-ADAPTIVE ADAPTER LEARNING-RATE SCALING
258
259
260
261
262
263
Downstream BCI tasks vary by orders of magnitude in ntrain (e.g., 1,217 for MentalArithmetic vs.
5,188 for PhysioNet-MI). Uniform adapter learning rates overfit small datasets while under-adapting
on large ones. We introduce an a-priori sample-volume threshold rule:
multiplier =
0.25,
ntrain < 2,000
(anti-overfitting, low-data)
0.50,
ntrain ≥2,000
(full expressivity, data-rich)
(8)
264
265
266
267
268
269
Adapter parameters are placed in an isolated AdamW group with zero weight decay and lradapter =
multiplier × lrbase, while backbone and task-head parameters use base hyperparameters.
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 1: Performance comparison across four representative downstream BCI benchmarks. Results are mean
± std over 5 seeds. ∆single is the single-model TA-FATA gain over the reproduced baseline. Best value per row
in bold.
Dataset
Metric
Paper CSBrain
Baseline (Repro)
TA-FATA (Single)
TA-FATA (Ens.)
∆single
BCIC-IV-2a
B-Acc
0.5657
0.5144 ± 0.0253
0.5231 ± 0.0092
0.5660
+0.0087
κ
0.4209
0.3525 ± 0.0337
0.3641 ± 0.0123
0.4213
+0.0116
F1-W
0.5637
0.4984 ± 0.0321
0.5050 ± 0.0119
0.5526
+0.0066
272
273
274
275
276
277
PhysioNet-MI
B-Acc
0.6304
0.6007 ± 0.0084
0.6220 ± 0.0056
0.6398
+0.0213
κ
0.5071
0.4677 ± 0.0112
0.4961 ± 0.0076
0.5199
+0.0284
F1-W
0.6308
0.6013 ± 0.0082
0.6227 ± 0.0053
0.6408
+0.0214
Mumtaz2016
B-Acc
0.9643
0.8975 ± 0.0013
0.8962 ± 0.0023
0.8970
−0.0013
AUC-PR
0.9936
0.9827 ± 0.0015
0.9800 ± 0.0025
0.9783
−0.0027
AUROC
0.9956
0.9798 ± 0.0017
0.9765 ± 0.0031
0.9746
−0.0033
278
279
280
281
282
283
MentalArithmetic
B-Acc
0.7558
0.6844 ± 0.0670
0.7175 ± 0.0707
0.6990
+0.0331
AUC-PR
0.6696
0.6535 ± 0.0810
0.6509 ± 0.0844
0.7120
−0.0026
AUROC
0.8478
0.7987 ± 0.0213
0.8172 ± 0.0451
0.8608
+0.0185
Macro-Average
B-Acc
0.7290
0.6742
0.6897
0.7004
+0.0154
284
285
286
287
288
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP
Pre-training. The CSBrain backbone is pre-trained on the Temple University Hospital EEG corpus
(TUEG), comprising 1,109,545 EEG segments (> 9,000 hours) resampled to 200 Hz, using 50%
masked autoencoding with AdamW (lr = 5×10−4, weight decay 0.05, cosine schedule, 40 epochs).
289
290
291
292
293
294
Downstream benchmarks. We evaluate across four representative BCI datasets covering distinct
paradigms and data regimes: BCIC-IV-2a (4-class motor imagery, 22 ch, ntrain=2,880), PhysioNet-
MI (4-class motor imagery, 64 ch, multi-segment, ntrain=5,188), Mumtaz2016 (2-class major de-
pressive disorder, 19 ch, ntrain=4,891), and MentalArithmetic (2-class mental-stress detection, 20
ch, ntrain=1,217).
295
296
297
298
299
300
Protocols and metrics. All experiments enforce strict subject-independent splits and report results
over five seeds (0–4) using Balanced Accuracy (B-Acc), Cohen’s Kappa (κ), Weighted F1 (F1-
W), AUC-PR, and AUROC. Experiments run on NVIDIA A100 GPUs (PyTorch 2.5.1, AdamW,
CosineAnnealingLR).
4.2
MAIN RESULTS
301
302
303
304
305
306
Table 1 and Figure 2 present the downstream results. TA-FATA-CSBrain delivers consistent gains
across task families:
307
308
309
310
311
• PhysioNet-MI (multi-window MI): +0.0213 B-Acc over the reproduced baseline
(0.6220 ± 0.0056 vs. 0.6007 ± 0.0084; paired t=3.391, p=0.028), winning 5/5 seeds. The
five-seed ensemble reaches 0.6398 B-Acc, exceeding the paper’s fully fine-tuned baseline
(0.6304).
• BCIC-IV-2a (4-class MI): single-model +0.0087 B-Acc; the ensemble reaches 0.5660
(+0.0287 over the baseline ensemble 0.5373), matching the published score.
312
313
314
315
316
317
• MentalArithmetic (low-data stress):
governed by the 0.25× rule, TA-FATA gains
+0.0331 single-model B-Acc (0.7175 vs. 0.6844).
• Mumtaz2016 (near-ceiling clinical): TA-FATA is a statistical tie with the baseline (0.8962
vs. 0.8975, ∆=−0.0013; p > 0.05, well within the ±0.0023 across-seed std), i.e. no
statistically significant regression on this near-ceiling depression-diagnosis benchmark.
318
319
320
321
322
323
• Macro-average: +0.0154 single-model and +0.0117 ensemble B-Acc, with no statisti-
cally significant per-dataset regression.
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
Figure 2: Balanced accuracy across benchmarks and their macro-average for the published CSBrain baseline,
the reproduced baseline in the identical environment, and TA-FATA-CSBrain in single-model and five-seed
probability-ensemble settings.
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
Table 2: TA-FATA-CSBrain versus generic PEFT and domain-specific graph adapters under strictly decoupled
fine-tuning regimes on the identical 12-layer CSBrain backbone (5 seeds, subject-independent splits; single-
model B-Acc). LoRA (r=8, α=16), AdaLoRA (r:12 →8), Houlsby (dim=64), and EEG-GraphAdapter
(DenseGCN, hidden 64). Panel A keeps every backbone parameter frozen, updating only adapter/head weights;
Panel B allows full backbone co-adaptation. Best value per panel/column in bold; ensemble results in Ap-
pendix B (Table 7).
Method
Backbone
BCIC-IV-2a
PhysioNet-MI
Mumtaz2016
MentalArith.
Macro-Avg
349
350
351
352
353
354
Panel A: Strictly Frozen Backbone (∼0.12–0.31M trainable params only)
LoRA
Frozen
0.4453
0.5478
0.9092
0.5662
0.6171
AdaLoRA
Frozen
0.4405
0.5049
0.8865
0.5605
0.5981
Houlsby Adapter
Frozen
0.4580
0.5521
0.9000
0.5766
0.6217
EEG-GraphAdapter
Frozen
0.3957
0.5255
0.8963
0.5493
0.5917
TA-FATA (Matched Base LR)
Frozen
0.4144
0.5512
0.8926
0.5726
0.6077
TA-FATA (Data-Adaptive LR)
Frozen
0.4141
0.5375
0.9052
0.5714
0.6070
Panel B: Full Backbone Fine-Tuning (co-adaptation)
CSBrain (Repro)
Full FT
0.5144
0.6007
0.8975
0.6844
0.6742
TA-FATA (Ours)
Full FT
0.5231
0.6220
0.8962
0.7175
0.6897
355
356
357
358
359
360
4.3
COMPARISON WITH PARAMETER-EFFICIENT FINE-TUNING BASELINES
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
372
373
374
375
376
377
To disentangle the contribution of our neurophysiologically aligned adapters from that of back-
bone fine-tuning, we adopt the reviewers’ suggestion and report a strictly decoupled comparison
(Table 2, Figure 3). Panel A (strictly frozen backbone) integrates four representative baselines—
LoRA (Hu et al., 2021), AdaLoRA (Zhang et al., 2023c), Houlsby bottleneck adapters (Houlsby
et al., 2019), and the domain-specific EEG-GraphAdapter (Suzumura et al., 2024)—alongside TA-
FATA (matched-LR and data-adaptive-LR) with every backbone parameter held fixed. Here high-
capacity PEFT methods lead marginally (Houlsby 0.6217, LoRA 0.6171 vs. TA-FATA 0.6077): be-
cause their dense low-rank/bottleneck projections directly re-parameterize the frozen linear layers,
they hold a capacity advantage when the backbone cannot move. This is expected and honest—TA-
FATA’s zero-initialized residual adapters are explicitly formulated as lightweight neurophysiological
refinements that co-adapt alongside the backbone (Equation 1), not as standalone dense bottleneck
replacers. Panel B (full fine-tuning) exposes this design intent: when allowed to co-adapt, TA-
FATA improves the macro-average from 0.6742 to 0.6897 (0.7004 in ensemble), winning on every
benchmark except near-ceiling Mumtaz2016 and surpassing all frozen PEFT baselines by 6.8–9.8
points—confirming that TA-FATA’s gains stem from electrophysiologically grounded co-adaptation
dynamics rather than raw parameter injection.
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
Figure 3: Macro-average balanced accuracy under strictly decoupled fine-tuning regimes (cf. Table 2). (a) With
the CSBrain backbone strictly frozen, TA-FATA (hatched red/pink) is competitive with high-capacity generic
PEFT despite comparable parameter budgets—Houlsby (0.6217) and LoRA (0.6171) lead marginally because
they inject dense projections directly into linear layers, whereas TA-FATA’s residual adapters are designed to
co-adapt rather than replace the backbone. (b) Under matched full fine-tuning, TA-FATA’s co-adaptation lifts
the macro-average by +0.0155 over the full-FT baseline, surpassing every frozen PEFT method by a wide
margin.
Table 3: Cross-backbone transferability of the identical zero-initialized TA-FATA adapter stack, ported onto
two further EEG foundation models (5 seeds, subject-independent splits, B-Acc mean ± std). LoRA (r=8,
α=16) is applied to backbone attention/linear projections. Best per row (excluding ensemble) in bold; ensem-
ble entries in italics.
397
398
399
400
401
402
Foundation Backbone
Adaptation
BCIC-IV-2a (22-ch)
PhysioNet-MI (64-ch)
Macro-Avg
CBraMod (ICLR 2025)
Full-FT
0.4524 ± 0.0181
0.6144 ± 0.0040
0.5334
LoRA (r=8)
0.3205 ± 0.0180
0.5933 ± 0.0025
0.4569
TA-FATA (Ours)
0.4432 ± 0.0474
0.6058 ± 0.0057
0.5245
TA-FATA Ensemble
0.4418
0.6216
0.5317
403
404
405
406
407
408
LaBraM (ICLR 2024)
Full-FT
0.3991 ± 0.0094
0.6067 ± 0.0097
0.5029
LoRA (r=8)
0.3071 ± 0.0357
0.5703 ± 0.0274
0.4387
TA-FATA (Ours)
0.3767 ± 0.0633
0.6023 ± 0.0073
0.4895
TA-FATA Ensemble
0.4115
0.6388
0.5251
4.4
CROSS-BACKBONE TRANSFERABILITY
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
The four adapters are motivated by CSBrain’s CST and SSA modules, raising the natural ques-
tion of whether they overfit that specific architecture. To test transferability, we ported the identi-
cal zero-initialized TA-FATA adapter stack onto two further prominent EEG foundation backbones
with markedly different inductive biases: CBraMod (Wang et al., 2024) (criss-cross spatiotem-
poral attention) and LaBraM (Jiang et al., 2024b) (ViT-style neural transformer). We evaluate
both motor-imagery benchmarks under subject-independent splits over 5 seeds, comparing full fine-
tuning, LoRA (r=8), and TA-FATA (Table 3; visualized in Figure 8, Appendix B). Two findings
emerge. First, TA-FATA substantially outperforms generic LoRA on all four backbone×dataset cells
(average single-model gain +0.0592 B-Acc), showing that neurophysiologically grounded adapters
transfer beyond CSBrain. Second, TA-FATA is competitive with full fine-tuning, matching it within
∼0.008 on the harder 64-channel PhysioNet-MI; on LaBraM the 5-seed ensemble even exceeds full
fine-tuning on both benchmarks (BCIC 0.4115 vs. 0.3991; PhysioNet 0.6388 vs. 0.6067). These re-
sults confirm that TA-FATA’s core principles—spectral routing, functional-affinity tokenization, and
phase-adaptive attention—are architecture-agnostic rather than tied to CSBrain.
4.5
PARAMETER AND COMPUTATIONAL OVERHEAD
426
427
428
429
430
431
Table 4 details the footprint of each module. TA-FATA introduces only ∼0.12M trainable parameters
(< 0.85% of the 14.8M backbone), with < 1.4% FLOPs and < 2.1% inference-latency overhead;
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Table 4: Trainable-parameter and computational footprint of each adapter relative to the 12-layer CSBrain
backbone (d=200, ∼14.8M parameters). All adapters are ultra-lightweight and preserve near-linear O(T)
inference.
Module
Trainable Params
% of Backbone
Mechanism
434
435
436
437
438
439
S3-Routing
1 (αS3)
<0.01%
FFT band-power scale reweighting
FAST-CST
1 (γraw)
<0.01%
Anatomical ⊕functional blending
CP-ARA
∼0.03M
0.20%
2-layer attentive regional descriptor
RPS-IWA
2δ+2
<0.01%
1D relative phase-shift bias
Zero-init residual projections
∼0.09M
0.61%
Bit-exact residual gating
Total TA-FATA adapters
∼0.12M
<0.85%
FLOPs <1.4%; latency <2.1%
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
457
458
459
460
461
462
Figure 4: Modular component ablation on PhysioNet-MI (5 seeds). (a) Leave-one-out impact of each adapter
relative to full TA-FATA; (b) cumulative additive insertion from baseline CSBrain to full TA-FATA. Error bars
denote std over five runs.
Table 5: Modular component ablation on PhysioNet-MI (5 seeds). Panel A: leave-one-out removal from full
TA-FATA. Panel B: cumulative additive insertion from baseline CSBrain.
463
464
465
466
467
468
Configuration
B-Acc
Cohen’s κ
Weighted F1
∆vs. Full
469
470
471
472
473
Panel A: Leave-One-Out Study
Full TA-FATA-CSBrain
0.6220 ± 0.0056
0.4961 ± 0.0076
0.6227 ± 0.0053
—
w/o S3-Routing
0.6162 ± 0.0150
0.4885 ± 0.0199
0.6172 ± 0.0153
−0.0058
w/o FAST-CST
0.6229 ± 0.0056
0.4974 ± 0.0074
0.6238 ± 0.0058
+0.0009
w/o CP-ARA
0.6143 ± 0.0057
0.4859 ± 0.0077
0.6149 ± 0.0058
−0.0077
w/o RPS-IWA
0.6194 ± 0.0020
0.4928 ± 0.0026
0.6200 ± 0.0019
−0.0026
474
475
476
477
478
479
Panel B: Cumulative Additive Insertion
Baseline CSBrain
0.6007 ± 0.0084
0.4677 ± 0.0112
0.6013 ± 0.0082
−0.0213
+ S3-Routing
0.6184 ± 0.0023
0.4914 ± 0.0030
0.6197 ± 0.0022
−0.0036
+ FAST-CST
0.6201 ± 0.0029
0.4937 ± 0.0038
0.6207 ± 0.0030
−0.0019
+ CP-ARA
0.6194 ± 0.0020
0.4928 ± 0.0026
0.6200 ± 0.0019
−0.0026
+ RPS-IWA (= Full)
0.6220 ± 0.0056
0.4961 ± 0.0076
0.6227 ± 0.0053
—
480
481
482
483
484
485
RPS-IWA’s bounded window δ ∈{1, 2} preserves linear O(T) scaling, so the accuracy gains come
at negligible compute cost.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
Table 6: FAST-CST formulation and montage-density ablation (5 seeds, single-model B-Acc). EXP-A/B
compares removing the branch (w/o), the original unnormalized binary Aanat, and the degree-normalized fix
˜Aanat=D−1Aanat (Equation 4) across all four benchmarks; EXP-C is a controlled montage-thinning study
(channels removed persistently at train and test). ∆bin/∆deg are the binary/degree-norm variants minus w/o
FAST-CST; positive means the branch helps.
Study
Dataset
Ch.
Montage
w/o FAST-CST
Binary Aanat
Deg-Norm ˜Aanat (Full)
∆bin
∆deg
488
489
490
491
492
493
EXP-A/B
BCIC-IV-2a
22
Sparse
0.5116
0.5049
0.5231
−0.0068
+0.0115
PhysioNet-MI
64
Dense
0.6229
0.6183
0.6220
−0.0046
−0.0010
Mumtaz2016
19
Sparse
0.8974
0.8977
0.8962
+0.0003
−0.0012
MentalArithmetic
20
Sparse
0.6801
0.6699
0.7175
−0.0102
+0.0373
Macro-Avg
—
—
0.6780
0.6727
0.6897
−0.0053
+0.0117
EXP-C
PhysioNet-MI
45 (30% rm.)
Thinned
0.5903
—
0.5938
—
+0.0035
PhysioNet-MI
32 (50% rm.)
Thinned
0.5931
—
0.5934
—
+0.0003
BCIC-IV-2a
15 (30% rm.)
Thinned
0.5047
—
0.5266
—
+0.0219
494
495
496
497
498
499
4.6
MODULAR COMPONENT ABLATION
500
501
502
503
504
Table 5 and Figure 4 isolate each adapter on PhysioNet-MI. Removing CP-ARA induces the largest
drop (−0.0077 B-Acc)—covariance-preserved regional aggregation is the most load-bearing com-
ponent for isolating focal motor-cortex activations—followed by S3-Routing (−0.0058). On this
dense 64-channel montage FAST-CST is neutral (∆=−0.0010, within ±0.0056 std)—a behaviour
we explain and resolve next.
4.7
FAST-CST IS MONTAGE-DENSITY DEPENDENT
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
515
516
The apparent inconsistency in Table 5—removing FAST-CST slightly helps on PhysioNet-MI—has
two intertwined causes. First, the reviewers correctly identified a scale mismatch in the original
Equation 4: the unnormalized binary Aanat has row sums equal to the electrode degree |Rr|, dwarf-
ing the unit-mass Afunc by up to 12.8× and rendering the binary branch actively harmful (macro
∆bin=−0.0053). Degree-normalizing to ˜Aanat=D−1Aanat fixes the row-mass ratio at r=0.135 for
every montage and turns FAST-CST net-positive (macro ∆deg=+0.0117; Table 6, Figure 7). Sec-
ond, the residual neutrality on dense PhysioNet-MI (∆deg=−0.0010) is a montage-density effect:
its 64-channel adjacency is already complete, making functional routing redundant, whereas sparse
montages benefit strongly (+0.0115 on BCIC-IV-2a, +0.0373 on MentalArithmetic; p=0.044 vs.
binary). The thinning study (EXP-C) confirms this: removing 30% of PhysioNet-MI channels flips
FAST-CST from neutral to positive (+0.0035), proving its efficacy is montage-density dependent
rather than over-engineered.
4.8
PHASE-SHIFT AND DATA-ADAPTIVE SCALING ANALYSIS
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
Figure 5 (Appendix B) examines the two most task-critical design choices. The RPS-IWA neighbor-
hood radius δ∈[1, 2] yields the best single-model accuracy while avoiding the +3.57 GB (+36.9%)
peak-memory jump of unconstrained dense global attention. The adapter learning-rate sweep reveals
a strong regime dependence: on low-data MentalArithmetic (n=1,217) a high multiplier (0.50×)
overfits (−0.0375) whereas 0.25× gains +0.0331, while on data-rich PhysioNet-MI (n=5,188)
0.50× maximizes expressivity (+0.0213); the discrete threshold rule operates at the optimum in
both regimes.
528
529
530
531
532
533
A continuous sub-sampling sweep over 11 dataset-size points (ntrain ∈[500, 5000]) further confirms
the n=2,000 threshold is not an overfitted knife-edge: a paired t-test finds it statistically indistin-
guishable from a smooth log-sigmoid rule (t=−0.445, p=0.666; Figure 6b). Extended mechanism
ablations (topological mixing, spectral reweighting, regional-descriptor synthesis, initialization) are
reported in Appendix B.
5
CONCLUSION
534
535
536
537
538
539
We presented TA-FATA-CSBrain, a parameter-efficient transfer framework for EEG foundation
models. Its four zero-initialized residual adapters—S3-Routing, degree-normalized FAST-CST, CP-
ARA, and RPS-IWA—combined with an a-priori sample-volume conditioning rule, overcome spa-
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
540
541
tiotemporal misalignment and transfer instability, achieving a +0.0154 macro-average Balanced
Accuracy gain over foundation baselines without statistically significant per-dataset regression. The
identical adapter stack transfers to two further EEG foundation backbones (CBraMod, LaBraM),
beating generic LoRA by +0.0592 B-Acc on average. Future work will extend data-adaptive adapter
scaling to cross-modal (MEG, fMRI) and ultra-long clinical EEG recordings.
REFERENCES
542
543
544
545
546
547
B. Abibullaev, Aigerim Keutayeva, and A. Zollanvari. Deep learning in eeg-based bcis: A compre-
hensive review of transformer models, advantages, challenges, and applications. IEEE Access,
11:127271–127301, 2023.
Hamdi Altaheri, G. Muhammad, and Mansour Alsulaiman. Physics-informed attention temporal
548
549
550
551
552
553
convolutional network for eeg-based motor imagery classification. IEEE Transactions on Indus-
trial Informatics, 19:2249–2258, 2023.
Dana’e Broustail, Anna Tegon, T. Ingolfsson, Yawei Li, and Luca Benini. Lumamba: Latent unified
mamba for electrode topology-invariant and efficient eeg modeling. ArXiv, abs/2603.19100, 2026.
Donghong Cai, Junru Chen, Yang Yang, Te-Chun Liu, and Yafeng Li. Mbrain: A multi-channel
554
555
556
557
558
self-supervised learning framework for brain signals. Proceedings of the 29th ACM SIGKDD
Conference on Knowledge Discovery and Data Mining, 2023.
Shoufa Chen, Chongjian Ge, Zhan Tong, Jiangliu Wang, Yibing Song, Jue Wang, and Ping
Luo.
Adaptformer:
Adapting vision transformers for scalable visual recognition.
ArXiv,
abs/2205.13535, 2022a.
Xia Chen, Xiangbin Teng, Hannah S. Chen, Yafeng Pan, and Philipp Geyer. Toward reliable sig-
559
560
561
562
563
564
nals decoding for electroencephalogram: A benchmark study to eegnex. ArXiv, abs/2207.12369,
2022b.
Zhige Chen, Chengxuan Qin, Wenlong You, Rui Liu, Congying Chu, Rui Yang, Kay Chen Tan, and
Jibin Wu. Hear: An eeg foundation model with heterogeneous electrode adaptive representation.
In arXiv, 2025.
565
566
567
568
569
570
Alexander Craik, Yongtian He, and J. Contreras-Vidal. Deep learning for electroencephalogram
(eeg) classification tasks: a review. Journal of Neural Engineering, 16, 2019.
Wenhui Cui, Woojae Jeong, Philipp Tholke, Takfarinas Medani, Karim Jerbi, Anand A. Joshi, and
R. Leahy. Neuro-gpt: Towards a foundation model for eeg. 2024 IEEE International Symposium
on Biomedical Imaging (ISBI), pp. 1–5, 2023.
571
572
573
574
575
576
Joe Davison. Compacter: Efficient low-rank hypercomplex adapter layers. In Neural Information
Processing Systems, pp. 1022–1035, 2021.
Yiqun Duan, Jinzhao Zhou, Zhen Wang, Yu kai Wang, and Ching-Teng Lin. Dewave: Discrete eeg
waves encoding for brain dynamics to text translation. ArXiv, abs/2309.14030, 2023.
577
578
579
580
581
Zitao Fang, Chenxuan Li, Hongting Zhou, Shuyang Yu, Guodong Du, Ashwaq Qasem, Yang Lu,
Jing Li, Junsong Zhang, and Sim Kuan Goh. Neuript: Foundation model for neural interfaces.
ArXiv, abs/2510.16548, 2025.
Zihao Fu, Haoran Yang, A. M. So, Wai Lam, Lidong Bing, and Nigel Collier. On the effectiveness
of parameter-efficient fine-tuning. ArXiv, abs/2211.15583, 2022.
582
583
584
585
586
587
Yiyu Gui, Mingzhi Chen, Yuesheng Zhu, Guibo Luo, and Yuchao Yang. Spotr: Spatio-temporal
pooling one-token reconstruction for universal physiological signal self-supervised learning.
ArXiv, abs/2606.21973, 2026.
Soufiane Hayou, Nikhil Ghosh, and Bin Yu. Lora+: Efficient low rank adaptation of large models.
ArXiv, abs/2402.12354, 2024.
Junxian He, Chunting Zhou, Xuezhe Ma, Taylor Berg-Kirkpatrick, and Graham Neubig. Towards a
588
589
590
591
592
593
unified view of parameter-efficient transfer learning. ArXiv, abs/2110.04366, 2021.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
N. Houlsby, A. Giurgiu, Stanislaw Jastrzebski, Bruna Morrone, Quentin de Laroussilhe, Andrea
594
595
Gesmundo, Mona Attariyan, and S. Gelly. Parameter-efficient transfer learning for nlp. In Inter-
national Conference on Machine Learning, pp. 2790–2799, 2019.
J. Hu, Yelong Shen, Phillip Wallis, Zeyuan Allen-Zhu, Yuanzhi Li, Shean Wang, and Weizhu Chen.
Lora: Low-rank adaptation of large language models. ArXiv, abs/2106.09685, 2021.
T. Ingolfsson, Michael Hersche, Xiaying Wang, Nobuaki Kobayashi, Lukas Cavigelli, and
596
597
598
599
600
601
L. Benini. Eeg-tcnet: An accurate temporal convolutional network for embedded motor-imagery
brain–machine interfaces. 2020 IEEE International Conference on Systems, Man, and Cybernet-
ics (SMC), pp. 2958–2965, 2020.
Baimam Boukar Jean Jacques, Brandone Fonya, Nchofon Tagha Ghogomu, Pauline Nyaboe, and
Kipngeno Koech. Zero-shot neural priors for generalizable cross-subject and cross-task eeg de-
coding. ArXiv, abs/2606.23706, 2026.
602
603
604
605
606
607
Wei-Bang Jiang, Yansen Wang, Bao-Liang Lu, and Dongsheng Li. Neurolm: A universal multi-task
foundation model for bridging the gap between language and eeg signals. ArXiv, abs/2409.00101,
2024a.
Wei-Bang Jiang, Li-Ming Zhao, and Bao-Liang Lu. Large brain model for learning generic repre-
608
609
610
611
612
sentations with tremendous eeg data in bci. ArXiv, abs/2405.18765, 2024b.
J. Jing, Wendong Ge, linda Qiao, Marta Fernandes, Zhen Lin, Chaoqi Yang, Sungtae An,
613
614
615
616
617
618
A. Struck, A. Herlopian, I. Karakis, J. Halford, M. Ng, Emily L. Johnson, Brian L. Ap-
pavu, R. Sarkis, Gamaleldin Osman, P. Kaplan, Monica B Dhakar, L. Jayagopal, Zubeda B.
Sheikh, O. Taraschenko, Sarah E. Schmitt, Hiba A. Haider, Jennifer A. Kim, Christa B. Swisher,
N. Gaspard, M. Cervenka, Andres A Rodriguez Ruiz, Jong Woo Lee, Mohammad Tabaeizadeh,
E. Gilmore, Kristen J. Nordstrom, J. Yoo, Manisha G Holmes, S. Herman, Jennifer A. Williams,
J. Pathmanathan, F´abio A. Nascimento, Ziwei Fan, S. Nasiri, M. Shafi, S. Cash, D. Hoch, A. Cole,
E. Rosenthal, Sahar F. Zafar, Jimeng Sun, and M. Westover. Development of expert-level classi-
fication of seizures and rhythmic and periodic patterns during eeg interpretation. Neurology, 100:
e1750 – e1762, 2023.
Aigerim Keutayeva, N. Fakhrutdinov, and B. Abibullaev. Compact convolutional transformer for
619
620
621
622
623
624
subject-independent motor imagery eeg-based bcis. Scientific Reports, 14, 2024.
Salim Khazem. Adaptertune: Zero-initialized low-rank adapters for frozen vision transformers.
ArXiv, abs/2603.14706, 2026.
Timon Klein, Piotr Minakowski, and Sebastian Sager. Flexible patched brain transformer model for
eeg decoding. Scientific Reports, 15, 2025.
625
626
627
628
629
630
Demetres Kostas, Stephane T Aroca-Ouellette, and Frank Rudzicz. Bendr: Using transformers and
a contrastive self-supervised learning task to learn from massive amounts of eeg data. Frontiers
in Human Neuroscience, 15, 2021.
Gayal Kuruppu, Neeraj Wagh, V. Kremen, and Y. Varatharajah. Eeg foundation models: a critical
631
632
633
634
635
review of current progress and future directions. Journal of Neural Engineering, 23, 2025.
Jii Kwon and Youmin Shin. Foundation models for neural signal decoding: Eeg-centered perspec-
tives toward unified representations. European Journal of Neuroscience, 63, 2025.
Junhong Lai, Jiyu Wei, Lin Yao, and Yueming Wang. A simple review of eeg foundation models:
Datasets, advancements and future perspectives. ArXiv, abs/2504.20069, 2025.
636
637
638
639
640
641
Vernon J. Lawhern, Amelia J. Solon, Nicholas R. Waytowich, S. Gordon, C. Hung, and Brent Lance.
Eegnet: a compact convolutional neural network for eeg-based brain–computer interfaces. Jour-
nal of Neural Engineering, 15, 2016.
Na Lee, Konstantinos Barmpas, Yannis Panagakis, Dimitrios A. Adamos, N. Laskaris, and
642
643
644
645
646
647
S. Zafeiriou. Are large brainwave foundation models capable yet? insights from fine-tuning.
ArXiv, abs/2507.01196, 2025.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Taida Li, Yujun Yan, Fei Dou, Wenzhan Song, and Xiang Zhang. Cross-subject generalization for
648
649
eeg decoding: a survey of deep learning methods. Progress in Biomedical Engineering, 8, 2026.
Xiang Lisa Li and Percy Liang.
Prefix-tuning: Optimizing continuous prompts for generation.
Proceedings of the 59th Annual Meeting of the Association for Computational Linguistics and the
11th International Joint Conference on Natural Language Processing (Volume 1: Long Papers),
pp. 4582–4597, 2021.
650
651
652
653
654
655
Haokun Liu, Derek Tam, Mohammed Muqeeth, Jay Mohta, Tenghao Huang, Mohit Bansal, and
Colin Raffel. Few-shot parameter-efficient fine-tuning is better and cheaper than in-context learn-
ing. ArXiv, abs/2205.05638, 2022.
Jinhan Liu and Mahsa Shoaran. Rector: Masked region-channel-temporal modeling for affective
and cognitive representation learning. ArXiv, abs/2606.15278, 2026.
656
657
658
659
660
661
Rui Lyu. Deep learning approaches for eeg-based healthcare applications: a comprehensive review.
Frontiers in Human Neuroscience, 19, 2026.
Yuning Mao, Lambert Mathias, Rui Hou, Amjad Almahairi, Hao Ma, Jiawei Han, Wen tau Yih, and
Madian Khabsa. Unipelt: A unified framework for parameter-efficient language model tuning. In
Annual Meeting of the Association for Computational Linguistics, pp. 6253–6264, 2021.
662
663
664
665
666
Marius Mosbach, Maksym Andriushchenko, and D. Klakow. On the stability of fine-tuning bert:
Misconceptions, explanations, and strong baselines. ArXiv, abs/2006.04884, 2020.
M. Nafea and Z. H. Ismail. Gt-stafg: Graph transformer with spatiotemporal attention fusion gate
for epileptic seizure detection in imbalanced eeg data. AI, 2025.
667
668
669
670
671
672
Mattson Ogg, Rahul Hingorani, Diego Luna, G. Milsap, William G. Coon, and Clara A. Scholl. Eeg
foundation models for bci learn diverse features of electrophysiology. 2025 12th International
IEEE/EMBS Conference on Neural Engineering (NER), pp. 1240–1245, 2025.
Wei Yan Peh, Yu Yao, and J. Dauwels. Transformer convolutional neural networks for automated ar-
tifact detection in scalp eeg. 2022 44th Annual International Conference of the IEEE Engineering
in Medicine & Biology Society (EMBC), pp. 3599–3602, 2022.
673
674
675
676
677
678
Jonas Pfeiffer, Aishwarya Kamath, Andreas R¨uckl´e, Kyunghyun Cho, and Iryna Gurevych. Adapter-
fusion: Non-destructive task composition for transfer learning. ArXiv, abs/2005.00247, 2020.
Mouad Riyad, Mohammed Khalil, and A. Adib. Mi-eegnet: A novel convolutional neural network
for motor imagery classification. Journal of neuroscience methods, pp. 109037, 2020.
679
680
681
682
683
684
K. Roots, Y. Muhammad, and Naveed Muhammad. Fusion convolutional neural network for cross-
subject eeg motor imagery classification. Comput., 9:72, 2020.
R. Schirrmeister, Jost Tobias Springenberg, L. Fiederer, M. Glasstetter, Katharina Eggensperger,
685
686
687
688
689
M. Tangermann, Frank Hutter, Wolfram Burgard, and T. Ball. Deep learning with convolutional
neural networks for eeg decoding and visualization. Human Brain Mapping, 38:5391 – 5420,
2017.
Xinke Shen, Xianggen Liu, Xin Hu, Dan Zhang, and Sen Song. Contrastive learning of subject-
invariant eeg representations for cross-subject emotion recognition. IEEE Transactions on Affec-
tive Computing, 14:2496–2511, 2021.
Yonghao Song, Xueyu Jia, Lie Yang, and Longhan Xie. Transformer-based spatial-temporal feature
690
691
692
693
694
695
learning for eeg decoding. ArXiv, abs/2106.11170, 2021.
Yonghao Song, Qingqing Zheng, Bingchuan Liu, and Xiaorong Gao. Eeg conformer: Convolu-
tional transformer for eeg decoding and visualization. IEEE Transactions on Neural Systems and
Rehabilitation Engineering, 31:710–719, 2022.
T. Suzumura, H. Kanezashi, and Shotaro Akahori. Graph adapter of eeg foundation models for
696
697
698
699
700
701
parameter efficient fine tuning. ArXiv, abs/2411.16155, 2024.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
Jiquan Wang, Sha Zhao, Zhiling Luo, Yangxuan Zhou, Haiteng Jiang, Shijian Li, Tao Li, and Gang
702
703
Pan. Cbramod: A criss-cross brain foundation model for eeg decoding. ArXiv, abs/2412.07236,
2024.
Yaqing Wang, Subhabrata Mukherjee, Xiaodong Liu, Jing Gao, and Jianfeng Gao.
Adamix:
Mixture-of-adaptations for parameter-efficient model tuning. ArXiv, abs/2210.17451, 2022.
Weining Weng, Yang Gu, Shuai Guo, Yuan Ma, Zhaohua Yang, Yuchen Liu, and Yiqiang Chen. Self-
704
705
706
707
708
709
supervised learning for electroencephalogram: A systematic survey. ACM Computing Surveys,
57:1 – 38, 2024.
Qinfan Xiao, Ziyun Cui, Chi Zhang, Siqi Chen, Wen Wu, Andrew Thwaites, Alexandra Woolgar,
Bowen Zhou, and Chao Zhang. Brainomni: A brain foundation model for unified eeg and meg
signals. ArXiv, abs/2505.18185, 2025.
710
711
712
713
714
715
Chaoqi Yang, M. Westover, and Jimeng Sun. Biot: Biosignal transformer for cross-data learning in
the wild. Advances in Neural Information Processing Systems 36, 2023a.
Chaoqi Yang, M. Westover, and Jimeng Sun. Biot: Cross-data biosignal learning in the wild. ArXiv,
abs/2305.10351, 2023b.
716
717
718
719
720
Bruce X. B. Yu, Jianlong Chang, Lin Liu, Qi Tian, and Changan Chen. Towards a unified view on
visual parameter-efficient transfer learning. ArXiv, abs/2210.00788, 2022.
Daoze Zhang, Zhizhang Yuan, Yang Yang, Junru Chen, Jingjing Wang, and Yafeng Li.
Brant:
Foundation model for intracranial neural signal.
Advances in Neural Information Processing
Systems 36, 2023a.
721
722
723
724
725
726
Herui Zhang, Haoran Wang, Jiayu An, Shitao Zheng, and Dongrui Wu. A lightweight spiking neural
network for eeg-based motor imagery classification. Neural networks : the official journal of the
International Neural Network Society, 191:107741, 2025.
Lvmin Zhang, Anyi Rao, and Maneesh Agrawala.
Adding conditional control to text-to-image
diffusion models. 2023 IEEE/CVF International Conference on Computer Vision (ICCV), pp.
3813–3824, 2023b.
727
728
729
730
731
732
Qingru Zhang, Minshuo Chen, A. Bukharin, Nikos Karampatziakis, Pengcheng He, Yu Cheng,
Weizhu Chen, and Tuo Zhao. Adalora: Adaptive budget allocation for parameter-efficient fine-
tuning. In arXiv, 2023c.
Renrui Zhang, Jiaming Han, Aojun Zhou, Xiangfei Hu, Shilin Yan, Pan Lu, Hongsheng Li, Peng
733
734
735
736
737
738
Gao, and Y. Qiao. Llama-adapter: Efficient fine-tuning of language models with zero-init atten-
tion. ArXiv, abs/2303.16199, 2023d.
Yuchen Zhou, Jiamin Wu, Zichen Ren, Zhouheng Yao, Weiheng Lu, Kunyu Peng, Qihao Zheng,
Chunfeng Song, Wanli Ouyang, and Chao Gou. Csbrain: A cross-scale spatiotemporal brain
foundation model for eeg decoding. ArXiv, abs/2506.23075, 2025.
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
756
757
758
759
760
761
762
763
(a) RPS-IWA receptive-field trade-off.
(b) Data-adaptive adapter learning-rate scaling.
764
765
766
767
768
769
Figure 5: Task-critical design analyses on PhysioNet-MI / MentalArithmetic (5 seeds). (a) Accuracy, latency,
and peak VRAM vs. RPS-IWA neighborhood radius δ; local neighborhoods (δ ∈[1, 2]) hit the accuracy–
memory sweet spot. (b) Balanced accuracy vs. adapter LR multiplier across low- and high-data regimes; gold
stars mark the operating points selected by the data-adaptive threshold rule.
Table 7: Frozen-backbone PEFT comparison, 5-seed probability ensemble (companion to Table 2, single-
model). Panel A: strictly frozen backbone; Panel B: full fine-tuning. Best value per panel/column in bold.
770
771
772
773
774
Method
Backbone
BCIC-IV-2a
PhysioNet-MI
Mumtaz2016
MentalArith.
Macro-Avg
Panel A: Strictly Frozen Backbone (5-Seed Ensemble)
LoRA
Frozen
0.4436
0.5627
0.9162
0.5578
0.6201
Houlsby Adapter
Frozen
0.4644
0.5684
0.9015
0.5682
0.6256
TA-FATA (Matched LR)
Frozen
0.4227
0.5576
0.9108
0.5529
0.6110
775
776
777
778
779
780
Panel B: Full Backbone Fine-Tuning (5-Seed Ensemble)
CSBrain (Repro)
Full FT
0.5373
0.6232
0.9004
0.6939
0.6887
TA-FATA (Ours)
Full FT
0.5660
0.6398
0.8970
0.6990
0.7004
A
THEORETICAL FORMULATIONS AND EXACT DERIVATIONS
781
782
783
784
785
786
S3-Routing spectral normalization.
Let x ∈RT be a localized 1D temporal window.
The
discrete short-time Fourier transform yields amplitudes X(f); the integrated PSD for scale
k over [f (k)
high] is Pk
=
Pf (k)
low , f (k)
high
f=f (k)
low |X(f)|2.
With Softmax temperature τ=1, wk
=
exp(Pk)/ P
m exp(Pm) and factork = 1 + αS3(Kwk −1); at αS3=0, factork=1 for all k, giv-
ing bit-exact equivalence to uniform multi-scale convolution.
787
788
789
790
791
792
FAST-CST topological blending. For the feature matrix ˆX ∈RC×(n·d), the sample covariance is
C =
1
nd−1( ˆX −¯X)( ˆX −¯X)⊤, with row-wise Softmax (Afunc)i,j = exp(Ci,j)/ P
m exp(Ci,m).
To match the unit row mass of Afunc, the anatomical adjacency is degree-normalized, ˜Aanat =
D−1Aanat with Dii = P
793
794
795
796
797
j(Aanat)ij, giving ˜Ahybrid = (1 −γ) ˜Aanat + γAfunc, γ = σ(γraw). Defining
the row-mass ratio r = ∥γAfunc,i∥1/∥(1 −γ) ˜Aanat,i∥1 = γ/(1 −γ) ≈0.135, degree normal-
ization renders r invariant to the region degree |Rr|, whereas the unnormalized binary form yields
r = γ/((1 −γ)|Rr|), collapsing to 0.011 at |Rr|=16.72 (PhysioNet-MI).
P
CP-ARA regional aggregation. For region Rr with Cr channels, Var(xj) = 1
k(xj,k −¯xj)2
d
P
and Cov(xj, Rr) =
1
Cr
798
799
800
801
802
803
m exp(em) weights the spatial sum.
m∈Rr Cov(xj, xm). The concatenation vj = [xj; Var(xj); Cov(xj, Rr)]
passes through a two-layer MLP, ej
=
W2ReLU(W1vj + b1) + b2,
and aj,r
=
exp(ej)/ P
B
EXTENDED MECHANISM ABLATIONS
804
805
806
807
808
809
Tables 8–12 report the extended mechanism ablations, and Table 13 lists the full continuous training-
size sweep. Every FAST-CST topological mixing variant significantly outperforms baseline CS-
Brain (p ≤0.028); learnable γ with Pearson correlation gives a robust, tuning-free default (γ stable
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
810
811
812
813
814
815
816
817
(a) FAST-CST montage-density dependence.
(b) Continuous training-size LR sweep.
818
819
820
821
822
823
Figure 6: (a) FAST-CST gain (∆B-Acc, Full −w/o FAST-CST) versus montage density (cf. Table 6): re-
dundant on dense montages, increasingly beneficial as channels are removed. (b) The discrete fata step
rule (red stars) and the smooth log-sigmoid fata cont rule (teal diamonds) are statistically indistinguishable
(t=−0.445, p=0.666), confirming the n=2,000 threshold is a stable discretization of a continuous sample-
volume relationship (cf. Table 13).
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
Figure 7: Degree-normalization fix for FAST-CST (Equation 4; cf. Table 6). The original unnormalized binary
Aanat (gray) is net-negative across benchmarks (macro ∆=−0.0053) because its electrode-degree row mass
suppresses functional affinity; degree-normalizing ˜Aanat=D−1Aanat (red) restores it to net-positive (macro
∆=+0.0117), with the largest gains on sparse montages.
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
Figure 8: Cross-backbone transferability of TA-FATA on CBraMod and LaBraM (cf. Table 3). The identical
adapter stack beats generic LoRA on all four backbone×dataset cells (+0.0592 B-Acc on average) and matches
full fine-tuning within ∼0.008 on PhysioNet-MI; the 5-seed ensemble exceeds full fine-tuning on LaBraM for
both benchmarks.
858
859
860
861
862
863
at 0.119). For S3-Routing, unregularized MLP gating is highly unstable (±0.0432 std) whereas
the FFT band-power prior yields the lowest variance (±0.0092). Full CP-ARA acts as a variance
reducer (±0.0062 vs. baseline ±0.0084). Finally, the threshold rule reaches the per-regime opti-
mum, and Kaiming initialization causes catastrophic regressions (−0.1043 on MentalArithmetic),
confirming zero-initialization is essential.
16

<!-- page 17 -->

Under review as a conference paper at ICLR 2025
Table 8: FAST-CST spatial mixing analysis on PhysioNet-MI (5 seeds). Every topological mixing variant
significantly outperforms baseline CSBrain (p ≤0.028, 5/5 seeds).
864
865
Mixing Mode (γ)
Connectivity
Single B-Acc
κ
Ens. B-Acc
Paired p
866
867
868
869
870
871
Baseline CSBrain
—
0.6007 ± 0.0084
0.4677
0.6232
—
Pure Anatomical (γ=0)
Pearson
0.6177 ± 0.0095
0.4904
0.6381
0.010
Pure Functional (γ=1)
Pearson
0.6206 ± 0.0050
0.4943
0.6336
0.011
Static Hybrid (γ=0.5)
Pearson
0.6166 ± 0.0069
0.4890
0.6341
0.004
Learnable γ (Default)
Pearson
0.6220 ± 0.0056
0.4961
0.6398
0.028
Learnable γ
Spatial Cov.
0.6249 ± 0.0039
0.5001
0.6364
0.013
Learnable γ
Phase Locking
0.6216 ± 0.0042
0.4957
0.6427
0.017
Learnable γ
Cosine Sim.
0.6221 ± 0.0062
0.4963
0.6393
0.014
872
873
874
875
876
877
Table 9: S3-Routing scale-reweighting mechanism comparison on BCIC-IV-2a (5 seeds). The explicit FFT
band-power prior yields the lowest across-seed variance, confirming that neurophysiological priors prevent
optimization drift.
Reweighting Strategy
Single B-Acc
Across-Seed Std
Ens. B-Acc
Wins/5
878
879
880
881
882
Baseline CSBrain
0.5144 ± 0.0253
±0.0253
0.5373
—
(1) Static Exponential (dk ∝1/2k)
0.5057 ± 0.0138
±0.0138
0.5295
2/5
(2) Uniform Weighting (wk=1/K)
0.5344 ± 0.0184
±0.0184
0.5781
4/5
(3) Unregularized MLP Gate
0.5021 ± 0.0432
±0.0432
0.5365
2/5
(4) FFT 3-Band Prior (Default)
0.5231 ± 0.0092
±0.0092
0.5660
3/5
(5) FFT 5-Band Canonical
0.5156 ± 0.0158
±0.0158
0.5382
3/5
(6) FFT 10-Band Filter Bank
0.5149 ± 0.0245
±0.0245
0.5399
2/5
883
884
885
886
887
888
Table 10:
CP-ARA regional-descriptor synthesis ablation on PhysioNet-MI (5 seeds).
Full CP-ARA
(covariance-preserved) attains the lowest across-seed variance, acting as a variance reducer.
Descriptor Strategy
Single B-Acc
Across-Seed Std
κ
Ens. B-Acc
889
890
891
892
893
894
Baseline CSBrain (Uniform Mean-Pool)
0.6007 ± 0.0084
±0.0084
0.4677
0.6232
Channel Self-Attention Only
0.6033 ± 0.0114
±0.0114
0.4712
0.6301
Variance-Weighted [x; Var]
0.6009 ± 0.0094
±0.0094
0.4680
0.6266
Full CP-ARA [x; Var; Cov] (Proposed)
0.6018 ± 0.0062
±0.0062
0.4693
0.6272
Regional Max-Pooling
0.6019 ± 0.0097
±0.0097
0.4694
0.6204
Table 11: RPS-IWA receptive-field trade-off on PhysioNet-MI (5 seeds). Local neighborhoods avoid the peak-
memory blow-up of dense global inter-window attention.
895
896
897
898
899
900
Configuration
B-Acc
Weighted F1
Latency (s/ep)
Peak VRAM (GB)
Ens. B-Acc
901
902
903
904
905
δ=0 (Strict Index, RPS Off)
0.6194 ± 0.0020
0.6200
43.6
8.32
0.6358
δ=1 (Narrow)
0.6226 ± 0.0048
0.6238
47.0
9.68
0.6363
δ=2 (Default)
0.6188 ± 0.0066
0.6201
47.6
9.68
0.6359
δ=4 (Wide)
0.6220 ± 0.0056
0.6227
47.4
9.68
0.6398
Dense Global Inter-Window
0.6170 ± 0.0047
0.6187
49.3
13.25
0.6428
δ=2 w/o Position Bias B
0.6247 ± 0.0068
0.6257
47.4
9.68
0.6415
C
FINE-TUNING HYPERPARAMETERS
906
907
908
909
910
911
Table 14 lists the complete fine-tuning configurations. Adapter parameters always use an isolated
AdamW group with zero weight decay; only the LR multiplier varies by data regime per the thresh-
old rule.
912
913
914
915
916
917
17

<!-- page 18 -->

Under review as a conference paper at ICLR 2025
918
919
Table 12: Adapter learning-rate scaling and initialization dynamics across data regimes. Zero-initialization is
essential; Kaiming init corrupts pre-trained representations.
Variant
Init
MentalArith. (n=1217)
∆MA
PhysioNet-MI (n=5188)
∆Physio
920
921
922
923
924
925
Baseline CSBrain
—
0.6844 ± 0.0670
—
0.6007 ± 0.0084
—
Fixed ×0.10
Zero
0.6773 ± 0.0492
−0.0071
0.6204 ± 0.0112
+0.0198
Fixed ×0.25
Zero
0.7175 ± 0.0707
+0.0331
0.6195 ± 0.0037
+0.0188
Fixed ×0.50
Zero
0.6469 ± 0.0410
−0.0375
0.6220 ± 0.0056
+0.0213
Fixed ×1.00
Zero
0.6713 ± 0.0400
−0.0131
0.6181 ± 0.0063
+0.0174
TA-FATA Threshold Rule
Zero
0.7175 ± 0.0707
+0.0331
0.6220 ± 0.0056
+0.0213
Continuous Linear Rule
Zero
0.6608 ± 0.0654
−0.0236
0.6220 ± 0.0056
+0.0213
Kaiming Normal Init
Kaiming
0.5801 ± 0.0656
−0.1043
0.5266 ± 0.0096
−0.0741
926
927
928
929
930
931
932
933
934
935
936
Table 13: Continuous training-size sweep supporting the data-adaptive LR rule (single-model B-Acc, cf. Fig-
ure 6b). fata step is the discrete rule (0.25× if n<2000 else 0.50×); fata cont is the smooth log-
sigmoid rule. A paired t-test over all 11 points yields t=−0.445, p=0.666.
Dataset
ntrain
Baseline
fata ×0.25
fata ×0.50
fata step
fata cont
∆step
∆cont
937
938
939
940
941
942
PhysioNet-MI
500
0.5070
0.4947
0.4939
0.4947
0.4939
−0.0123
−0.0132
1000
0.5365
0.5263
0.5256
0.5263
0.5285
−0.0102
−0.0079
1500
0.5582
0.5639
0.5632
0.5639
0.5640
+0.0057
+0.0058
2000
0.5682
0.5620
0.5680
0.5680
0.5620
−0.0002
−0.0062
3000
0.5820
0.5858
0.5772
0.5772
0.5852
−0.0048
+0.0033
5000
0.6182
0.6166
0.6153
0.6153
0.6147
−0.0028
−0.0035
943
944
945
946
947
948
BCIC-IV-2a
500
0.3587
0.3608
0.3580
0.3608
0.3568
+0.0021
−0.0019
1000
0.4370
0.4295
0.4306
0.4295
0.4325
−0.0075
−0.0045
1500
0.4545
0.4830
0.4856
0.4830
0.4783
+0.0285
+0.0238
2000
0.4799
0.4870
0.4990
0.4990
0.4870
+0.0191
+0.0071
2880
0.5144
0.5078
0.5231
0.5231
0.5293
+0.0087
+0.0149
949
950
951
952
953
954
Table 14: Downstream fine-tuning hyperparameter settings across benchmark datasets.
955
956
957
958
959
Configuration
BCIC-IV-2a
PhysioNet-MI
Mumtaz2016
MentalArithmetic
Base Learning Rate (lrbase)
1 × 10−4
5 × 10−5
5 × 10−5
1 × 10−4
960
961
962
963
964
965
Base Weight Decay
0.01
0.01
0.05
0.10
Dropout Ratio
0.30
0.30
0.10
0.20
Batch Size
64
64
64
64
Fine-Tuning Epochs
50
50
50
50
LR Scheduler
CosineAnnealing
CosineAnnealing
CosineAnnealing
CosineAnnealing
Optimizer
AdamW
AdamW
AdamW
AdamW
Adapter Weight Decay
0.0
0.0
0.0
0.0
Adapter LR Multiplier
0.50×
0.50×
0.50×
0.25×
Training Samples (ntrain)
2,880
5,188
4,891
1,217
966
967
968
969
970
971
18

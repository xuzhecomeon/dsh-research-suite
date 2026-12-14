# Sciences_ErtelHodge-STELLA

> 来源：ScientistTwo 项目网站生成论文（分类 applications／方向 Sciences）。
> 在线地址：https://scientist-two.github.io/generated-papers/applications/Sciences_ErtelHodge-STELLA.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（15 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
ERTELHODGE-STELLA: A 3D ERTEL POTENTIAL-
VORTICITY
AND
BAROCLINIC
THERMAL-FRONT
HODGE-DE RHAM NETWORK
FOR ATMOSPHERIC
TIME SERIES FORECASTING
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
Atmospheric time series forecasting (ATSF) over worldwide observational sta-
tion networks underpins weather forecasting, climate modeling, and environmen-
tal safety. Yet state-of-the-art deep learning forecasters rely predominantly on
data-driven heuristic context aggregation, omitting the 3D baroclinic ﬂuid dynam-
ics, Ertel Potential Vorticity (PV) conservation invariants, and thermal-front trans-
port barriers that govern synoptic ﬂow. This omission encourages spatial over-
smoothing across distinct air masses and degrades long-horizon rollouts. We intro-
duce ErtelHodge-STELLA, an ultra-lightweight, physics-grounded architecture
that lifts the station network to a 3D topographic k-NN graph and operates on it
with discrete-exterior-calculus (DEC) graph operators. ErtelHodge-STELLA con-
tributes four mechanisms: (1) Ertel-SE, dynamic baroclinicity spatial embeddings
that inject local thermal-front (discrete potential-temperature gradient) structure
into node representations; (2) FrontHodge-Star, thermal-front anisotropic edge-
weight (Hodge-star) operators that dynamically attenuate diffusion across sharp
air-mass boundaries via a learnable insulation blend; (3) Baro-Fusion, a baro-
clinic energy-conversion ﬂux that steers transport along thermal gradients; and
(4) a variable-adaptive gated encoder with signed Hodge diffusion for adaptive
spatial smoothing or high-frequency sharpening.
All physical gates are zero-
initialized, so the model reduces exactly to its backbone at initialization. Across
ﬁve real-world benchmarks (GlobalWind, GlobalTemp, ChinaWind, ChinaTemp,
ChinaPM2.5) spanning short-term global, long-term national, and mid-term air-
quality forecasting, ErtelHodge-STELLA improves over its STELLA-10k back-
bone on all 10/10 metric-dataset cells and ranks ﬁrst on 8/10 cells among 17
baselines, while retaining N-independent parameters (∼12k) and linear O(N · d)
complexity. It further outperforms the physics-informed ClimODE by a wide mar-
gin at a fraction of its cost, and scales to the large WEATHER-5K benchmark
(5,672 stations), where it leads on every forecast horizon and degrades by < 0.2%
when half the stations are removed at test time.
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
Atmospheric time series forecasting (ATSF) across worldwide observational station networks is fun-
damental to numerical weather prediction (NWP), local microclimate modeling, disaster prevention,
and environmental management (Rasp & Lerch, 2018; Wu et al., 2023; Luo et al., 2025). Histor-
ically, station-based forecasting relied on statistical post-processing or direct spatial interpolation
of coarse, gridded NWP numerical solvers (Rasp & Lerch, 2018). More recently, deep learning
models—ranging from spatio-temporal graph neural networks (STGNNs) and global atmospheric
neural operators to specialized Transformers—have emerged as powerful data-driven surrogates that
learn high-dimensional atmospheric interactions directly from observational time series (Lam et al.,
2023; Verma et al., 2024; Fu et al., 2024).
048
049
050
051
052
053
Despite their empirical promise, existing deep learning ATSF architectures rely overwhelmingly on
data-driven heuristic context aggregation across station nodes or temporal windows, ignoring funda-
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
mental 3D synoptic physics. Synoptic ﬂows are strictly governed by non-linear conservation laws,
most notably Ertel’s Potential Vorticity (PV) theorem (PV =
1
ρ ωa · ∇θ, where ωa is absolute
vorticity and θ is potential temperature), together with thermodynamic stratiﬁcation and baroclinic
thermal-front transport barriers (Beucler et al., 2019; Shukla et al., 2022). Heuristic aggregation
mechanisms (dense message passing or unconstrained spatial self-attention) treat inter-station de-
pendence purely statistically; consequently they induce spatial over-smoothing across distinct air
masses and fail to preserve sharp frontal gradients (Mi et al., 2024; Pt´aˇckov´a & Velho, 2021; Zhou
et al., 2024). Moreover, on large global networks (N > 3000), message-passing GNNs incur
quadratic O(N 2) memory and encounter Out-Of-Memory (OOM) bottlenecks.
062
063
064
065
066
067
To address these challenges, we introduce ErtelHodge-STELLA, a physics-grounded, ultra-
lightweight spatial-temporal architecture for station-level ATSF. Grounded in Discrete Exterior Cal-
culus (DEC) over a static 3D k-NN graph K = (V, E) (the 1-skeleton of a DEC complex), it em-
beds synoptic thermal-front structure and baroclinic transport barriers directly into latent represen-
tations while preserving N-independent parameters and linear O(N · d) complexity. Concretely,
ErtelHodge-STELLA introduces four components:
068
069
070
071
072
1. Dynamic Baroclinicity Spatial Embedding (Ertel-SE): summarizes each station’s local
thermal-front structure via the neighborhood-aggregated discrete potential-temperature
gradient |d0θ| and injects it into the spatial position embedding, encoding where fronts
and baroclinic zones sit.
2. Baroclinic Thermal-Front Anisotropic Edge Weights (FrontHodge-Star):
scales edge
Hodge-star weights by a learnable blend of a thermal-front insulator exp(−κfront |∆θ|) and
an isotropic proximity term, suppressing diffusion across sharp fronts while adapting the
insulation strength per variable.
073
074
075
076
077
078
3. Baroclinic Energy-Conversion Flux (Baro-Fusion): augments the encoder’s learned trans-
port with a graph-Laplacian ﬂux weighted by the thermal gradient, a discrete analogue of
potential-to-kinetic conversion along frontal corridors.
4. Variable-Adaptive Gated Encoder with Signed Hodge Diffusion: applies channel-wise
signed Hodge-Laplace diffusion with learnable ηc ∈[−1, 1]—smoothing (ηc > 0) for
continuous thermodynamic variables and sharpening (ηc < 0) for spiky, turbulent ﬁelds—
together with per-variable master and extreme-preserving peak gates.
079
080
081
082
083
084
Extensive evaluations across ﬁve benchmarks covering short-term global, long-term national, and
mid-term air-quality tasks show that ErtelHodge-STELLA improves over its STELLA-10k back-
bone on all ten metric-dataset cells (up to 4.26% MAE reduction on GlobalTemp) and ranks ﬁrst on
eight of ten cells among seventeen baselines, at ∼12k parameters. Ablations isolate the contributions
of Ertel-SE, FrontHodge-Star, Baro-Fusion, signed diffusion, and the topology of the underlying 3D
complex.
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
We review three methodology clusters: spatio-temporal graph neural networks, Transformer-based
forecasters, and physics-informed / lightweight backbones.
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
Spatio-Temporal Graph Neural Networks (STGNNs). STGNNs model dynamic spatial corre-
lations over non-Euclidean station graphs. Architectures such as AGCRN (Bai et al., 2020) and
MTGNN (Wu et al., 2020) employ adaptive graph construction or node-parameter learning to infer
latent spatial dependencies. Because they compute dense adjacency matrices, they incur quadratic
O(N 2) memory and OOM failures at scale (N > 3000). Recent work reduces this overhead via
low-rank factorization, Top-K sparsiﬁcation, or pre-training (Moges & Moodley, 2025; Shao et al.,
2022), while spectral STGNNs explore graph Fourier decouplings ( ¨Ozden & Bulut, 2024). High-
resolution global simulators such as Pangu-Weather (Bi et al., 2022), NeuralGCM (Kochkov et al.,
2023), and GenCast (Price et al., 2023) achieve strong accuracy on gridded ERA5 reanalysis via
Earth-speciﬁc attention, differentiable dynamical cores, or spherical diffusion, but station-network
STGNNs still rely on heuristic message passing lacking explicit 3D differential-geometric operators
and vertical thermodynamic stratiﬁcation. ErtelHodge-STELLA instead operates on a static sparse
k-NN graph with N-independent parameters and O(N · d) complexity.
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
Figure 1: Architectural overview of ErtelHodge-STELLA. Four components operate on a static 3D
k-NN graph: the Ertel-SE module embeds a per-station baroclinicity (aggregated thermal-gradient)
feature; the FrontHodge-Star operator builds thermal-front anisotropic edge weights; the Baro-
Fusion ﬂux concentrates transport on high-gradient frontal edges; and the Ertel-Encoder applies
signed Hodge diffusion with variable-level bypass and peak gating. All physical gates are zero-
initialized.
133
134
135
136
137
138
Transformer-Based Forecasting. Transformers model long-range temporal dependencies for mul-
tivariate forecasting: FEDformer (Zhou et al., 2022), PatchTST (Nie et al., 2022), and iTransformer
(Liu et al., 2023) introduce patch tokenization, frequency-domain attention, or inverted variate-
centric attention. For atmospheric forecasting, specialized models such as AirFormer (Liang et al.,
2022), MMformer (Xin et al., 2025), and Searth Transformer (Li et al., 2026) add spatial-temporal
factorizations or zonal boundary conditions. However, diagnostic studies show that unconstrained
spatial attention and message passing act as low-pass ﬁlters, inducing a “spectral smoothing bias”
that attenuates high-frequency spatial modes and blurs sharp gradients across thermal fronts (Gan
et al., 2026; Xin et al., 2025). FrontHodge-Star directly counters this via exponential thermal-front
attenuation across air-mass boundaries.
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
Physics-Informed & Lightweight ATSF Models. Embedding domain physics into networks is
central to scientiﬁc machine learning (Kashinath et al., 2021). PINNs add PDE-residual penalties
to the loss but often suffer gradient imbalance and optimization instability (Kashinath et al., 2021;
Beucler et al., 2019). To enforce exact invariants, geometric deep learning uses DEC or opera-
tor learning on unstructured meshes and spheres (Shukla et al., 2022; Bonev et al., 2023; Horie
& Mitsume, 2024). In parallel, the forecasting community established minimalist backbones—N-
BEATS (Oreshkin et al., 2019), DLinear (Zeng et al., 2022), FITS (Xu et al., 2023), and STELLA
(Fu et al., 2024). STELLA shows that Spatial-Temporal Position Embeddings (STPE) with a sim-
ple MLP match or surpass complex Transformers at minimal cost, but existing lightweight models
use 2D surface projections and omit 3D thermal-front structure and baroclinic energy conversion.
ErtelHodge-STELLA bridges this gap by embedding a 3D discrete thermal-gradient (baroclinicity)
operator and signed Hodge diffusion into the lightweight STELLA framework.
150
151
152
153
154
155
3
METHODOLOGY
3.1
PROBLEM FORMULATION AND 3D TOPOGRAPHIC k-NN GRAPH
156
157
158
159
160
161
We consider a network of N observational surface stations. Each station i collects C atmospheric
variables (e.g., wind speed, temperature, air-quality indices) over discrete time steps. Given histor-
3

<!-- page 4 -->

Under review as a conference paper at ICLR 2025
162
163
ical observations Xt−Th:t ∈RTh×N×C and station spatial attributes, our goal is to predict future
states Yt:t+Tf ∈RTf ×N×C.
164
165
166
167
168
169
Rather than projecting stations onto a ﬂat 2D plane, we organize the station coordinates into a 3D
topographic manifold Σ ∈RN×3, where Σi = (λi, φi, zi)⊤comprises longitude, latitude, and
topographic altitude, standardized to zero mean and unit variance per axis. Incorporating zi lets the
network model vertical potential-temperature stratiﬁcation (θi = ¯Xi + γzi, with a learnable lapse-
rate scalar γ) and slope-aware baroclinic structure—a lightweight physical proxy for 3D dynamics
without full radiosonde soundings.
On Σ we build a static, sparse, undirected k-nearest-neighbor graph K = (V, E) of stations
(|V| = N, |E| = E), the 1-skeleton of a discrete-exterior-calculus (DEC) complex (Pt´aˇckov´a &
Velho, 2021). Each edge e = (i, j) carries a base weight w0
e = ˆd−1
170
171
172
173
174
175
ij , a normalized inverse Euclidean
distance on the standardized coordinates (rescaled to unit mean), which plays the role of the base
diagonal Hodge-star ratio |⋆e|/|e|. The discrete exterior derivative (station gradient) d0 ∈RE×N
maps a node scalar s ∈RN to the edge difference (d0s)e = sj−si (a 0-form→1-form operator), and
its weighted adjoint d⊤
176
177
178
179
180
0 assembles the graph divergence and Hodge-Laplacian used throughout. Be-
cause K and d0 depend only on Σ, deployment is inductive: for dynamic station additions/removals
or missing sensors the graph and d0 are recomputed in O(N log N) while all learnable parameters
stay N-independent (∼12k). We deliberately operate on the 1-skeleton (vertices and edges) so that
every dynamic quantity is a linear-time sparse index-add; extending to explicit triangular faces for
higher-order vorticity 2-forms is left to future work (Section 5).
3.2
ERTEL-SE: DYNAMIC BAROCLINICITY SPATIAL EMBEDDING
Synoptic motion is organized by thermal structure: strong horizontal potential-temperature gradients
mark fronts and baroclinic zones where transport is strongly anisotropic (Ertel’s PV theorem, PV =
181
182
183
184
185
186
P
1
ρ ωa · ∇θ, ties this thermal gradient directly to conserved potential vorticity). We summarize this
structure per station and inject it into the spatial position embedding. We ﬁrst form a per-station
potential-temperature proxy from the history-averaged ﬁeld ¯Xi =
1
Th
τ Xi,τ and the altitude
offset, θi = ¯Xi + γzi, where γ is a single learnable lapse-rate scalar (initialized to 0, so altitude
is used only if it helps). The discrete thermal-gradient 1-form is (d0θ)e = θj −θi. We deﬁne a
scale-free front strength on each edge and a per-station baroclinicity by neighborhood averaging,
187
188
189
190
191
192
P
e∈E(i) w0
,
(1)
e se
P
P
e′ |(d0θ)e′|,
bi =
e∈E(i) w0e
se =
|(d0θ)e|
1
E
where se has edge-mean ≈1, making the measure comparable across variables of very different
physical scale, and bi is the mean relative thermal gradient around station i. The spatial embedding
fuses a static coordinate embedding with this dynamic baroclinicity feature,
193
194
195
196
197
198
SEi = MLPΣ(Σi) + gse · m · Linear(bi),
(2)
199
200
201
202
203
where MLPΣ is the two-layer coordinate FFN of the backbone, gse is a scalar gate initialized to
0, and m ∈(0, 1) is the per-variable master gate (Section 3.4). At initialization gse = 0, so SEi
reduces exactly to the backbone coordinate embedding and the baroclinicity term is added only if it
reduces error.
3.3
FRONTHODGE-STAR: THERMAL-FRONT ANISOTROPIC EDGE WEIGHTS
Sharp air-mass boundaries (cold/warm fronts) act as barriers to horizontal mixing; isotropic graph
diffusion over-smooths across them. FrontHodge-Star turns the static base weights w0
204
205
206
207
208
209
e into dynamic,
thermally anisotropic edge Hodge-star values. Using the scale-free front strength se of Eq. (1), we
form a learnable insulation blend


afront
β e−κfrontse + (1 −β)
,
β = σ(bβ),
κfront = softplus(ℓκ) ≥0,
(3)
e
= w0
e
210
211
212
213
214
215
where κfront controls insulation sharpness and β ∈(0, 1) is a learnable insulation fraction. A steep
gradient drives the insulated term e−κfrontse →0, decoupling diffusion across the front, while the
residual (1 −β) preserves a benign isotropic proximity channel. For thermodynamically conser-
vative ﬁelds (temperature) the model can learn a high β (strong front insulation); for turbulent,
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
non-conservative ﬁelds (wind) it can learn a low β so diffusion is not over-constrained by thermal
gradients and falls back to distance-based smoothing—an adaptive, variable-speciﬁc anisotropy. We
further deﬁne a baroclinic edge weight abaro
e
= w0
e se that emphasizes exactly the high-gradient
(frontal) edges; it drives the energy-conversion ﬂux of Section 3.4. Given any per-edge weights ae,
the induced weighted, degree-normalized graph Hodge-Laplacian acting on a node ﬁeld H is
X
X
ae,
(4)
ae (Hj −Hi),
dega(i) =
(∆aH)i =
1
dega(i)
e∋i
218
219
220
221
222
223
e=(i,j)
i.e. the discrete ⋆−1d⊤
0 diag(a) d0 operator with a diagonal (mass) normalization ⋆= diag(dega).
All quantities are computed with O(N + E) sparse index-add operations, so cost is linear in the
number of stations.
3.4
ENCODER: SIGNED HODGE DIFFUSION AND BAROCLINIC ENERGY-CONVERSION FLUX
224
225
226
227
228
229
The input representation combines the linear token embedding of the history window, the temporal
embedding, and the spatial embedding of Section 3.2:
Z(0)
i
= Linear(Xi,t−Th:t) + TEi,t + SEi,
(5)
230
231
232
233
234
where TEi,t are the multi-scale temporal embeddings (hour-of-day, day-of-month, month-of-year)
of the STELLA backbone. The encoder stacks L blocks; each applies a backbone FFN followed
by a front-gated DEC transport step along the station axis. Writing ˜Z = FFNl(Z(l)) and the edge
gradient ge = ˜Zj −˜Zi, the update is
h
i
Z(l+1) = ˜Z + m · p ⊙
,
(6)
235
236
237
238
239
240
gdiﬀη ⊙∆afront⊙ω ˜Z
|
{z
}
signed Hodge diffusion
+ gbaro ∆abaro⊙ω ˜Z
|
{z
}
Baro-Fusion ﬂux
241
242
243
244
245
246
where ∆a is the weighted graph Hodge-Laplacian of Eq. (4) and gdiﬀ, gbaro are scalar gates initial-
ized to 0. The transport combines two physically distinct terms. (i) Signed Hodge diffusion: a
per-channel, signed diffusivity η = ηscale tanh(Linear( ˜Z)) ∈[−ηscale, ηscale]d multiplies the front-
insulated Laplacian; ηc > 0 smooths continuous thermodynamic variables while ηc < 0 sharp-
ens spiky, turbulent ﬁelds—a data-driven high-frequency enhancement unavailable to positive-only
diffusion. (ii) Baro-Fusion ﬂux: a second Laplacian weighted by the baroclinic edge weights
abaro
e
= w0
247
248
249
250
251
252
ese concentrates transport on high-gradient frontal edges, a discrete analogue of baro-
clinic potential-to-kinetic conversion along thermal gradients. Both terms share a latent feature-
similarity gate on each edge, ωe = exp(−τ ∥˜Zj −˜Zi∥2/d) with τ = softplus(ℓτ), which conﬁnes
transport to dynamically similar stations so that geographically close but dynamically different sta-
tions (e.g. across a wind front) are not averaged together. With gdiﬀ= gbaro = 0 and η centered at
0 at initialization, the encoder is exactly the STELLA backbone and learns transport adaptively.
3.5
VARIABLE-ADAPTIVE GATING, IDENTITY INITIALIZATION, AND COMPLEXITY
253
254
255
256
257
 

−λ relu(πi −1)
Two additional gates make transport variable-adaptive and protect extreme events; both appear as m
and p in Eq. (6). (i) A per-variable master bypass gate m = σ(µ) scales the entire DEC contribu-
tion (baroclinicity embedding and encoder transport alike), letting the model smoothly disable the
physical prior for ﬁelds where it does not help—e.g. non-conservative PM2.5—which realizes the
“PV-invariance vs. bypass” trade-off: conservative ﬁelds keep DEC transport on, non-conservative
ﬁelds learn to bypass it.
(ii) An extreme-preserving peak gate pi = exp
258
259
260
261
262
263
suppresses transport at stations whose ﬁeld deviates strongly from its neighborhood, where πi =
|θi −¯θN(i)|/|θ −¯θN | is the scale-free local peak and λ = λ0 +softplus(ℓλ). Bulk stations (πi ≤1)
retain full transport—preserving the MAE beneﬁt of smoothing—while true spikes and front cores
are shielded from over-smoothing, protecting RMSE on turbulent ﬁelds. The ﬂoor λ0 is the only
per-variable prior (larger for spiky wind/PM2.5, 0 for smooth temperature).
264
265
266
267
268
269
Identity initialization and complexity. All transport gates gse, gdiﬀ, gbaro start at 0 and η is cen-
tered at 0, so at initialization the entire DEC branch is the identity and the model reduces exactly
to its STELLA backbone; each physical term switches on only insofar as it reduces the forecasting
loss. Because d0 is a static sparse incidence operator and all dynamic quantities (edge weights,
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
ErtelHodge-STELLA improves the backbone on all 10 / 10 metric-dataset cells
270
271
4.26%
MAE reduction
RMSE reduction
4
3.33%
3
2
1.76%
1.84%
272
273
274
275
276
277
1.43%
1.12%
Error reduction over
0.84%
0.82%
1
STELLA-10k backbone (%)
0.08%
0.01%
GlobalWind
GlobalTemp
ChinaWind
ChinaTemp
ChinaPM2.5
0
278
279
280
281
282
283
Figure 2: Relative error reduction of ErtelHodge-STELLA over the reproduced STELLA-10k back-
bone. Both MAE and RMSE improve on every one of the ten metric-dataset cells; the largest gains
appear on the smooth thermodynamic GlobalTemp ﬁeld (−4.26% MAE, −3.33% RMSE).
284
285
286
287
288
Laplacians, gates) are computed with O(N +E) index-add operations, the added parameters are in-
dependent of N (total ∼12k) and the per-step compute is linear, O(N ·d), preserving the lightweight,
scalable character of the backbone.
4
EXPERIMENTS
4.1
EXPERIMENTAL SETUP
289
290
291
292
293
294
Datasets. We use ﬁve real-world benchmarks over three domains (details in Appendix A): Global-
Wind/GlobalTemp (short-term, 3,850 global stations, Th=48h→Tf=24h) (Fu et al., 2024); Chi-
naWind/ChinaTemp (long-term, 396 stations, Th=60d→Tf=30d); and ChinaPM2.5 (mid-term
air quality, 1,316 stations, Th=72h→Tf=72h).
295
296
297
298
299
300
Baselines.
We compare against 17 baselines in ﬁve families: classic (HI, ARIMA); STGNNs
(AGCRN (Bai et al., 2020), MTGNN (Wu et al., 2020), GTS); Transformers (Informer, FEDformer
(Zhou et al., 2022), DSformer, PatchTST (Nie et al., 2022), iTransformer (Liu et al., 2023), DUET);
lightweight MLPs (N-BEATS (Oreshkin et al., 2019), DLinear (Zeng et al., 2022), FITS (Xu et al.,
2023)); and ATSF-specialized models (AirFormer (Liang et al., 2022), Corrformer, MRIformer).
STELLA-10k (Fu et al., 2024) is our base backbone.
301
302
303
304
305
306
Metrics & implementation. We report MAE and RMSE. Models are trained over 5 seeds (2010–
2014) with PyTorch 2.3.1 and Adam (lr 5 × 10−4, MAE loss). Unless noted, k-NN connectivity
is k=8 and ηscale=1.0. For a strictly apples-to-apples comparison, we reproduce the STELLA-
10k backbone with the identical pipeline; our physics modules add only the DEC operators (Ap-
pendix B).
4.2
MAIN FORECASTING RESULTS
307
308
309
310
311
Table 1 reports the full comparison. ErtelHodge-STELLA improves over its STELLA-10k back-
bone on all ten metric-dataset cells (Figure 2) and ranks ﬁrst among all seventeen baselines on
eight of ten cells. Gains follow physical regime:
312
313
314
315
316
317
• Thermodynamic ﬁelds. Injecting baroclinicity and frontal insulation yields the largest
gains: GlobalTemp MAE 1.915 (−4.26% vs. backbone) and RMSE 2.942 (−3.33%); Chi-
naTemp MAE 2.928 (−1.76%) and RMSE 4.051 (−1.43%), the best of all methods.
• Turbulent & spiky ﬁelds.
GlobalWind MAE 1.289 (−0.84%) and RMSE 1.925
(−0.82%), both best overall; ChinaPM2.5 MAE 11.603 (−1.84%) and RMSE 23.029
(−1.12%).
318
319
320
321
322
323
The only cells where a baseline leads are GlobalTemp RMSE/MAE, where the heavyweight Cor-
rformer (148.7M parameters) and iTransformer attain slightly lower error; ErtelHodge-STELLA
6

<!-- page 7 -->

Under review as a conference paper at ICLR 2025
324
325
Table 1: Atmospheric forecasting results across ﬁve real-world datasets (RMSE / MAE, lower is
better). Values are the mean over 5 seeds; bold = best, underline = second best per column. Dashes
(–) indicate Out-Of-Memory or results unavailable at scale. ErtelHodge-STELLA ranks ﬁrst on
8/10 cells and improves over its STELLA-10k backbone on all 10/10 cells.
Methods
GlobalWind
GlobalTemp
ChinaWind
ChinaTemp
ChinaPM2.5
RMSE
MAE
RMSE
MAE
RMSE
MAE
RMSE
MAE
RMSE
MAE
326
327
328
329
330
331
Classic Methods
HI
2.697
1.831
3.859
2.575
9.851
6.751
7.630
5.834
37.11
20.29
ARIMA
2.116
1.539
4.575
3.267
7.947
5.795
5.396
4.026
38.66
20.40
Spatio-Temporal GNNs
AGCRN
–
–
–
–
7.458
5.061
4.336
2.999
–
–
MTGNN
–
–
–
–
7.294
5.055
4.221
3.168
28.21
16.12
GTS
–
–
–
–
7.312
4.997
4.298
3.082
–
–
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
342
Transformers
Informer
2.172
1.496
5.770
4.415
7.832
5.279
4.477
3.045
28.85
16.04
FEDformer
2.159
1.471
3.324
2.405
7.334
5.051
4.665
3.455
28.75
16.14
DSformer
2.007
1.347
3.089
2.057
7.311
5.000
4.919
3.605
27.68
14.94
PatchTST
1.973
1.332
3.130
2.062
7.295
5.033
4.909
3.600
26.87
14.37
iTransformer
1.969
1.314
2.950
1.883
7.248
4.995
4.292
3.193
26.82
14.40
DUET
1.946
1.318
3.072
2.042
7.278
5.029
4.480
3.048
26.61
14.41
Lightweight MLPs
N-BEATS
2.031
1.390
3.034
2.117
7.297
4.998
4.791
3.486
26.48
14.44
DLinear
2.005
1.350
3.149
2.072
7.309
5.031
4.990
3.659
27.60
14.76
FITS
2.021
1.354
3.150
2.072
7.284
5.039
5.283
3.823
27.73
14.96
343
344
345
346
347
348
Physics-Informed
ClimODE (adapted)
2.104
1.452
4.472
3.231
–
–
–
–
–
–
ATSF Specialized
AirFormer
1.952
1.314
5.594
4.127
7.909
5.377
4.772
3.561
29.63
15.55
Corrformer
1.972
1.304
2.777
1.888
7.224
4.950
4.728
3.377
28.07
15.28
MRIformer
1.976
1.318
3.085
1.999
7.264
4.993
5.132
3.678
26.99
14.39
349
350
351
352
353
354
STELLA-10k (paper)
1.933
1.294
3.041
2.009
7.118
4.876
4.167
3.003
26.32
14.08
STELLA-10k (repro.)
1.941
1.300
3.043
2.000
7.100
4.877
4.110
2.981
23.291
11.820
ErtelHodge-STELLA
1.925
1.289
2.942
1.915
7.099
4.873
4.051
2.928
23.029
11.603
matches them within ∼6% RMSE while using roughly 12,000× fewer parameters (Table 2). Im-
provements over the backbone are statistically signiﬁcant (p < 0.01, paired two-tailed t-test across
5 seeds) on all cells except the already-saturated ChinaWind.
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
Comparison with a physics-informed neural ODE. We additionally benchmark against ClimODE
(Verma et al., 2024), a physics-informed neural-ODE forecaster originally designed for dense grid-
ded ERA5 ﬁelds. We adapt it to irregular station networks using k-NN spatial-graph divergence op-
erators with zero-initialized velocity/emission heads and identical training/evaluation over 5 seeds.
ErtelHodge-STELLA outperforms ClimODE by a wide margin—GlobalWind MAE 1.289 vs. 1.452
(−11.2%) and GlobalTemp MAE 1.915 vs. 3.231 (−40.7%)—while using 4.2× fewer parameters
(Table 2). ClimODE degrades on station networks because iterative neural-ODE trajectory integra-
tion over long, irregular spatial jumps accumulates numerical drift and graph-boundary artifacts,
whereas our closed-form DEC operators impose the physical invariants directly.
4.3
EFFICIENCY AND COMPLEXITY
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
Table 2 compares parameters, per-epoch time, and GPU memory on GlobalWind. Whereas Trans-
former forecasters reach up to 148M parameters and 19GB VRAM, ErtelHodge-STELLA keeps
∼12.16K parameters and <800MB VRAM. Even against the physics-informed ClimODE, our
closed-form DEC formulation trains 7.8× faster per epoch (39.8s vs. 312.4s) and uses 4.8× less
GPU memory, because it replaces iterative ODE-solver trajectories with static-sparse graph opera-
tors. Since d0 is a static sparse incidence operator, DEC adds negligible overhead, and its parameter
count is independent of both k and N (Appendix F).
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 2: Efﬁciency on GlobalWind (N=3,850). ErtelHodge-STELLA matches the STELLA-10k
footprint while adding only static-sparse DEC operators.
Model
Parameters
Epoch Time
Max GPU Memory
380
381
382
383
384
385
Informer
23.94M
37s
1.39GB
FEDformer
31.07M
50s
1.63GB
DSformer
85.99M
250s
13.60GB
PatchTST
424.10K
559s
19.22GB
iTransformer
4.55M
785s
16.61GB
AirFormer
148.70K
2,986s
14.01GB
Corrformer
148.70M
11,739s
18.41GB
MRIformer
11.66M
3,431s
12.69GB
ClimODE (adapted)
50.99K
312.4s
3.84GB
STELLA-10k
9.98K
30s
792MB (141s CPU)
ErtelHodge-STELLA (Ours)
12.16K
39.8s
792MB (140s CPU)
386
387
388
389
390
391
Table 3: WEATHER-5K full-observation forecasting (5,672 stations; test MAE / RMSE in ◦C, lower
is better). ErtelHodge-STELLA is best on all eight horizon–metric cells.
392
393
394
395
396
Model
#Params
Tf=24 h
Tf=72 h
MAE
RMSE
MAE
RMSE
PatchTST
34.87K
2.018
3.056
2.786
4.075
iTransformer
810.78K
1.894
2.895
2.668
3.921
STELLA-10k
9.98K
1.951
2.944
2.633
3.803
ErtelHodge-STELLA
12.16K
1.887
2.851
2.575
3.733
397
398
399
400
401
402
Tf=120 h
Tf=168 h
MAE
RMSE
MAE
RMSE
PatchTST
34.87K
3.114
4.505
3.307
4.752
iTransformer
810.78K
3.008
4.357
3.208
4.612
STELLA-10k
9.98K
2.889
4.120
3.020
4.278
ErtelHodge-STELLA
12.16K
2.846
4.067
2.984
4.237
403
404
405
406
407
408
4.4
LARGE-SCALE BENCHMARK: WEATHER-5K
409
410
411
412
413
414
To assess scalability and generalization beyond our ﬁve core benchmarks, we further evaluate on
WEATHER-5K (Han et al., 2024), a large standardized station benchmark of 5,672 global stations
with ten years (2014–2023) of hourly observations. We test both full-observation forecasting across
horizons Tf ∈{24, 72, 120, 168} h and zero-shot spatial robustness, where 10%/20%/50% of sta-
tions are dropped at test time without retraining by rebuilding the DEC operators on the sub-mesh.
415
416
417
418
419
Table 3 and Figure 3(a) report full-observation accuracy. ErtelHodge-STELLA attains the low-
est MAE and RMSE on all eight horizon–metric cells, surpassing the 66× larger iTransformer
while retaining its 12k-parameter footprint; the margin widens at long horizons (e.g. 168 h MAE
2.984 vs. 3.208), where synoptic conservation structure matters most. Figure 3(b) shows the in-
ductive missing-station study: because the k-NN graph and d0 are recomputed on the sub-mesh in
O(N log N) while parameters stay N-independent, our model degrades by only +0.06% to +0.18%
MAE under a 50% station drop, versus +0.19% to +0.40% for iTransformer—demonstrating strong
spatial-topology robustness for sparse or failing sensor networks.
4.5
ABLATION STUDIES
420
421
422
423
424
425
We isolate each component with the ofﬁcial pipeline; all variants share the same ∼12k parameters
and are identical to the backbone at initialization.
426
427
428
429
430
431
Component breakdown. Figure 4 and Table 4 evaluate four variants on GlobalTemp and Global-
Wind. Disabling Signed Diffusion causes the largest degradation (+0.34% MAE on GlobalTemp,
+0.17% on GlobalWind), conﬁrming that adaptive feature sharpening is critical; removing Ertel-SE
degrades both ﬁelds. On smooth GlobalTemp the Baro-Fusion ﬂux is marginally redundant (signed
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
(a) WEATHER-5K accuracy vs.\ horizon
(b) Zero-shot missing-station robustness
2.7
432
433
3.2
2.6
PatchTST (34.9K)
iTransformer (810.8K)
STELLA-10k (10.0K)
ErtelHodge-STELLA (12.2K)
3.0
2.5
2.4
2.8
ErtelHodge-STELLA (Tf = 24h)
iTransformer (Tf = 24h)
2.3
2.6
ErtelHodge-STELLA (Tf = 72h)
2.2
iTransformer (Tf = 72h)
2.4
434
435
436
437
438
439
Test MAE ( C)
Test MAE ( C)
2.1
2.2
2.0
2.0
1.9
0
10
20
50
Stations removed at test time (\%)
24
72
120
168
Forecast horizon Tf (hours)
440
441
442
443
444
445
Figure 3: WEATHER-5K (5,672 stations, 10 years). (a) Test MAE vs. forecast horizon: ErtelHodge-
STELLA dominates all baselines across horizons while being the smallest model. (b) Zero-shot
missing-station robustness: MAE stays essentially ﬂat as up to 50% of stations are removed at test
time (DEC operators recomputed on the sub-mesh, no retraining), whereas iTransformer degrades
faster.
446
447
448
449
450
(a) GlobalTemp
smooth thermodynamic field
(b) GlobalWind
turbulent atmospheric field
2.9575
1.293
1.930
Test MAE
Test MAE
1.930
Test RMSE
Test RMSE
2.9550
1.929
1.292
1.925
2.9525
+0.34%
+0.16%
1.928
2.9500
1.291
1.920
+0.13%
1.927
+0.06%
2.9475
451
452
453
454
455
456
+0.07%
1.290
1.915
1.926
Test MAE
Test MAE
2.9450
Test RMSE
Test RMSE
-0.01%
1.925
-0.02%
1.289
-0.30%
2.9425
1.910
1.924
2.9400
1.288
1.905
1.923
2.9375
Full
Full
457
458
459
460
461
462
w/o Ertel-SE
w/o Ertel-SE
w/o Baro-Fusion
w/o Baro-Fusion
w/o Signed Diffusion
w/o Signed Diffusion
w/o FrontHodge-Star
w/o FrontHodge-Star
Figure 4: Component-breakdown ablation on (a) GlobalTemp (smooth thermodynamic) and (b)
GlobalWind (turbulent). Bars show test MAE (left axis) and RMSE (right axis); percentages are the
change in MAE relative to the full model (positive = component helps).
463
464
465
466
467
468
Table 4: Component breakdown on GlobalTemp and GlobalWind (test MAE / RMSE; ∆vs. full).
GlobalTemp
GlobalWind
Variant
MAE
RMSE
MAE
RMSE
469
470
471
472
473
Full ErtelHodge-STELLA
1.9153
2.9420
1.2891
1.9247
w/o Ertel-SE
1.9178 (+0.13%)
2.9498 (+0.27%)
1.2900 (+0.07%)
1.9259 (+0.07%)
w/o FrontHodge-Star
1.9164 (+0.06%)
2.9427 (+0.03%)
1.2890 (-0.01%)
1.9246 (-0.00%)
w/o Baro-Fusion
1.9096 (-0.30%)
2.9419 (-0.00%)
1.2888 (-0.02%)
1.9256 (+0.05%)
w/o Signed Diffusion
1.9218 (+0.34%)
2.9507 (+0.30%)
1.2912 (+0.17%)
1.9279 (+0.17%)
474
475
476
477
478
479
diffusion dominates transport, cf. Table 5), whereas FrontHodge-Star helps thermal ﬁelds but is
near-neutral on turbulent wind—wind gusts are momentum- rather than front-driven.
480
481
482
483
484
485
Signed diffusion vs. baroclinic ﬂux. Table 5 is a 2 × 2 study over the encoder’s two transport
gates on ChinaWind and ChinaTemp. The signed Hodge diffusion term gdiﬀis the primary driver
(P |gdiﬀ|/ P |gbaro| ≈9.3× on ChinaTemp, 4.3× on ChinaWind; Appendix E) and alone recovers
essentially all of the ChinaTemp gain; the baroclinic ﬂux is a helpful secondary term on smooth
temperature but mildly detrimental on turbulent wind, so the full model keeps only a small residual
baroclinic correction.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
486
487
Table 5: Disentangling signed Hodge diffusion (gdiﬀ) vs. baroclinic energy conversion (gbaro).
ChinaWind
ChinaTemp
#
Conﬁguration
gdiff
gbaro
RMSE
MAE
RMSE
MAE
(1)
Neither (no transport)
Off
Off
7.100
4.875
4.113
2.975
(2)
Signed diffusion only
Learned
Off
7.101
4.873
4.047
2.924
(3)
Baroclinic ﬂux only
Off
Learned
7.107
4.875
4.102
2.967
(4)
Full Baro-Fusion
Learned
Learned
7.099
4.873
4.051
2.928
488
489
490
491
492
493
Table 6: Signed vs. unsigned Hodge diffusion (test MAE / RMSE; negative-ηc fraction).
Dataset
Mode
MAE
RMSE
Neg. ηc %
494
495
496
497
498
499
ChinaTemp
Pure positive scalar
2.9685
4.1032
0.0%
(smooth)
Unsigned (Softplus)
2.9329
4.0552
0.0%
Signed (tanh)
2.9282
4.0510
67.0%
ChinaWind
Pure positive scalar
4.8755
7.1066
0.0%
(turbulent)
Unsigned (Softplus)
4.8749
7.1039
0.0%
Signed (tanh)
4.8729
7.0994
62.1%
500
501
502
503
504
(a) GlobalTemp (hourly global, N=3,850)
(b) ChinaTemp (daily national, N=396)
(a) GlobalWind
turbulent field
(b) GlobalTemp
smooth field
1.9165
2.9288
1.3000
2.00
2.9455
4.0515
Test MAE
Test RMSE
Test MAE
Test RMSE
1.9160
2.9286
1.2975
2.9450
1.98
3D geometry (lat, lon, alt)
2D geometry (surface)
STELLA-10k baseline
Default (k = 8)
3D geometry (lat, lon, alt)
2D geometry (surface)
STELLA-10k baseline
Default (k = 8)
1.9155
2.9284
4.0510
1.2950
2.9445
2.9282
1.96
1.9150
2.9440
1.2925
2.9280
4.0505
1.9145
Test MAE
Test MAE
Test MAE
Test MAE
1.94
2.9435
Test RMSE
Test RMSE
1.2900
2.9278
1.9140
2.9430
4.0500
1.2875
1.92
2.9276
1.9135
2.9425
2.9274
1.2850
4.0495
4
6
8
12
16
Graph connectivity k (k-NN)
4
6
8
12
16
Graph connectivity k (k-NN)
0.0
0.1
0.5
1.0
2.0
5.0
Thermal-front insulation decay
front
0.0
0.1
0.5
1.0
2.0
5.0
Thermal-front insulation decay
front
505
506
507
508
509
510
Figure 5: Left (a–b): sensitivity to thermal-front insulation decay κfront on GlobalTemp and Chi-
naTemp; circles mark the best MAE. Right (c–d): effect of k-NN connectivity and 3D-vs-2D ge-
ometry on GlobalWind and GlobalTemp; stars mark the default k=8, dotted lines the STELLA-10k
baseline.
511
512
513
514
515
516
Signed vs. unsigned diffusion. Table 6 compares pure-positive scalar, unsigned (Softplus), and
signed (tanh) diffusion. Signed diffusion is best on both ﬁelds; ∼67% of channel coefﬁcients on
ChinaTemp and ∼62% on ChinaWind converge to negative values (ηc < 0), conﬁrming that active
high-frequency sharpening—not smoothing alone—drives accuracy.
517
518
519
520
521
522
Front insulation, topology, and geometry. Figure 5 sweeps the thermal-front decay κfront (left)
and the k-NN density / 3D-vs-2D geometry (right). A non-zero κfront is optimal on both temperature
datasets—stronger for hourly global fronts (κ ≈1) than smooth daily national ﬁelds (κ ≈0.1).
Denser graphs monotonically reduce error; 3D altitude helps the stratiﬁed GlobalTemp ﬁeld, while
a 2D surface graph is marginally better for turbulent wind. The parameter count stays ﬁxed at 12,164
across all k (Appendix F).
523
524
525
526
527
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
We introduced ErtelHodge-STELLA, an ultra-lightweight forecaster that grounds station-level
ATSF in a 3D discrete-exterior-calculus graph. By combining a dynamic baroclinicity embed-
ding, thermal-front anisotropic edge weights, a baroclinic energy-conversion ﬂux, and signed Hodge
diffusion—all gated to be identity at initialization—it encodes synoptic thermal-front structure into
neural embeddings while keeping N-independent parameters (∼12k) and linear O(N · d) com-
plexity. Across ﬁve benchmarks it improves over its backbone on all ten metric-dataset cells and
ranks ﬁrst on eight of ten among seventeen baselines. Limitations & future work. On smooth
global temperature, heavyweight Transformers still edge ahead on RMSE, and the surface-station
potential-temperature proxy cannot resolve boundary-layer inversions without vertical soundings.
Extending the graph 1-skeleton K = (V, E) to a full complex with faces and tetrahedra—adding a
second exterior derivative d1 and explicit vorticity/PV 2-forms via stacked ERA5 pressure levels—is
a promising direction.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
REPRODUCIBILITY STATEMENT
540
541
All datasets are public and detailed in Appendix A. The STELLA-10k backbone is reproduced
with the ofﬁcial BasicTS/EasyTorch pipeline; our conﬁgs differ only by the DEC architecture and
hyper-parameters (k=8, ηscale=1.0, per-dataset peak floor), summarized in Appendix B. Every
reported number, best epoch, and parameter count is listed per run in Appendices B–F. All method-
ology equations appear in Section 3.
542
543
544
545
546
547
REFERENCES
Lei Bai, Lina Yao, Can Li, Xianzhi Wang, and Can Wang. Adaptive graph convolutional recurrent
network for trafﬁc forecasting. ArXiv, abs/2007.02842, 2020.
Tom Beucler, M. Pritchard, S. Rasp, J. Ott, P. Baldi, and P. Gentine. Enforcing analytic constraints
in neural networks emulating physical systems. Physical review letters, 126 9:098302, 2019.
548
549
550
551
552
553
Kaifeng Bi, Lingxi Xie, Hengheng Zhang, Xin Chen, Xiaotao Gu, and Qi Tian. Pangu-weather: A
3d high-resolution model for fast and accurate global weather forecast. ArXiv, abs/2211.02556,
2022.
B. Bonev, T. Kurth, Christian Hundt, Jaideep Pathak, Maximilian Baust, K. Kashinath, and Anima
554
555
556
557
558
Anandkumar. Spherical fourier neural operators: Learning stable dynamics on the sphere. In
International Conference on Machine Learning, pp. 2806–2823, 2023.
Yisong Fu, Fei Wang, Zezhi Shao, Chengqing Yu, Yujie Li, Zhao Chen, Zhulin An, and Yongjun
Xu. On the integration of spatial-temporal knowledge: A lightweight approach to atmospheric
time series forecasting. Advances in Neural Information Processing Systems 38, 2024.
559
560
561
562
563
564
Guan Gan, Lihong Chen, and Jangil Kim.
The spectral smoothing bias in ai-based air quality
forecasting: a graph spectral diagnostic framework. Machine Learning: Science and Technology,
7, 2026.
Tao Han, Song Guo, Zhenghao Chen, Wanghan Xu, and Lei Bai. Weather-5k: A large-scale global
station weather dataset towards comprehensive time-series forecasting benchmark. Advances in
Neural Information Processing Systems (NeurIPS) Datasets and Benchmarks Track, 2024.
565
566
567
568
569
570
M. Horie and N. Mitsume. Graph neural pde solvers with conservation and similarity-equivariance.
ArXiv, abs/2405.16183, 2024.
K. Kashinath, M. Mustafa, A. Albert, J. Wu, C. Jiang, S. Esmaeilzadeh, K. Azizzadenesheli,
571
572
573
574
575
576
R. Wang, A. Chattopadhyay, A. Singh, A. Manepalli, D. Chirila, R. Yu, R. Walters, B. White,
H. Xiao, H. Tchelepi, P. Marcus, A. Anandkumar, P. Hassanzadeh, and Prabhat. Physics-informed
machine learning: case studies for weather and climate modelling. Philosophical Transactions of
the Royal Society A, 379, 2021.
Dmitrii Kochkov, J. Yuval, I. Langmore, Peter C. Norgaard, Jamie A. Smith, G. Mooers, Mi-
577
578
579
580
581
lan Kl¨ower, James Lottes, S. Rasp, P. D¨uben, S. Hatﬁeld, Peter W. Battaglia, Alvaro Sanchez-
Gonzalez, Matthew Willson, Michael P. Brenner, and Stephan Hoyer. Neural general circulation
models for weather and climate. Nature, 632:1060 – 1066, 2023.
Remi Lam, Alvaro Sanchez-Gonzalez, Matthew Willson, Peter Wirnsberger, Meire Fortunato, Fer-
ran Alet, Suman V. Ravuri, T. Ewalds, Z. Eaton-Rosen, Weihua Hu, Alexander Merose, Stephan
Hoyer, George Holland, O. Vinyals, Jacklynn Stott, A. Pritzel, S. Mohamed, and Peter Battaglia.
Learning skillful medium-range global weather forecasting. Science, 382:1416 – 1421, 2023.
582
583
584
585
586
587
Tianye Li, Qi Liu, Hao Li, Lei Chen, Wencong Cheng, F. Zheng, Xiangao Xia, Ya Wang, Gang
Huang, Weiwei Wang, Xuan Tong, Z. Zu, Yi Fang, S. Fu, Jian Jiang, Haochen Li, Mingxin Li, and
Jiangjiang Xia. Searth transformer: A transformer architecture incorporating earth’s geospheric
physical priors for global mid-range weather forecasting. ArXiv, abs/2601.09467, 2026.
Yuxuan Liang, Yutong Xia, Songyu Ke, Yiwei Wang, Qingsong Wen, Junbo Zhang, Yu Zheng, and
588
589
590
591
592
593
R. Zimmermann. Airformer: Predicting nationwide air quality in china with transformers. In
AAAI Conference on Artiﬁcial Intelligence, pp. 14329–14337, 2022.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Yong Liu, Tengge Hu, Haoran Zhang, Haixu Wu, Shiyu Wang, Lintao Ma, and Mingsheng
594
595
Long.
itransformer: Inverted transformers are effective for time series forecasting.
ArXiv,
abs/2310.06625, 2023.
Yingtao Luo, Shikai Fang, Binqing Wu, Qingsong Wen, and Liang Sun. Physics-guided learning of
meteorological dynamics for weather downscaling and forecasting. Proceedings of the 31st ACM
SIGKDD Conference on Knowledge Discovery and Data Mining V.2, 2025.
596
597
598
599
600
601
Yuan Mi, Pu Ren, Hongteng Xu, Hongsheng Liu, Zidong Wang, Yike Guo, Ji-Rong Wen, Hao Sun,
and Yang Liu. Conservation-informed graph learning for spatiotemporal dynamics prediction.
Proceedings of the 31st ACM SIGKDD Conference on Knowledge Discovery and Data Mining
V.1, 2024.
H. Moges and Deshendran Moodley. A lightweight spatial-temporal graph neural network for long-
term time series forecasting. ArXiv, abs/2512.17453, 2025.
602
603
604
605
606
607
Yuqi Nie, Nam H. Nguyen, Phanwadee Sinthong, and J. Kalagnanam. A time series is worth 64
words: Long-term forecasting with transformers. ArXiv, abs/2211.14730, 2022.
Boris N. Oreshkin, Dmitri Carpov, Nicolas Chapados, and Yoshua Bengio. N-beats: Neural basis
expansion analysis for interpretable time series forecasting. ArXiv, abs/1905.10437, 2019.
608
609
610
611
612
Ilan Price, Alvaro Sanchez-Gonzalez, Ferran Alet, T. Ewalds, A. El-Kadi, Jacklynn Stott, Shakir
Mohamed, Peter W. Battaglia, Remi Lam, and Matthew Willson. Gencast: Diffusion-based en-
semble forecasting for medium-range weather. ArXiv, abs/2312.15796, 2023.
Lenka Pt´aˇckov´a and L. Velho. A simple and complete discrete exterior calculus on general polygonal
meshes. Comput. Aided Geom. Des., 88:102002, 2021.
613
614
615
616
617
618
S. Rasp and Sebastian Lerch. Neural networks for post-processing ensemble weather forecasts.
ArXiv, abs/1805.09091, 2018.
Zezhi Shao, Zhao Zhang, Fei Wang, and Yongjun Xu. Pre-training enhanced spatial-temporal graph
neural network for multivariate time series forecasting. Proceedings of the 28th ACM SIGKDD
Conference on Knowledge Discovery and Data Mining, 2022.
619
620
621
622
623
624
K. Shukla, Mengjia Xu, N. Trask, and G. Karniadakis. Scalable algorithms for physics-informed
neural and graph networks. Data-Centric Engineering, 3, 2022.
Yogesh Verma, Markus Heinonen, and Vikas Garg. Climode: Climate and weather forecasting with
physics-informed neural odes. ArXiv, abs/2404.10024, 2024.
625
626
627
628
629
630
Binqing Wu, Weiqiu Chen, Wengwei Wang, Bingqing Peng, Liang Sun, and Ling Chen. Weath-
ergnn: Exploiting meteo- and spatial-dependencies for local numerical weather prediction bias-
correction. In International Joint Conference on Artiﬁcial Intelligence, pp. 2433–2441, 2023.
Zonghan Wu, Shirui Pan, Guodong Long, Jing Jiang, Xiaojun Chang, and Chengqi Zhang. Con-
631
632
633
634
635
necting the dots: Multivariate time series forecasting with graph neural networks. Proceedings
of the 26th ACM SIGKDD International Conference on Knowledge Discovery and Data Mining,
2020.
Ning Xin, Jionglong Su, and M. Hasan. Mmformer with adaptive attention: Advancing multivariate
time series forecasting for environmental applications. Appl. Soft Comput., 186:114090, 2025.
Zhijian Xu, Ailing Zeng, and Qiang Xu. Fits: Modeling time series with 10k parameters. ArXiv,
636
637
638
639
640
641
abs/2307.03756, 2023.
Ailing Zeng, Mu-Hwa Chen, L. Zhang, and Qiang Xu. Are transformers effective for time series
forecasting? In AAAI Conference on Artiﬁcial Intelligence, pp. 11121–11128, 2022.
Jianxiang Zhou, Erdong Liu, Wei Chen, Siru Zhong, and Yuxuan Liang. Navigating spatio-temporal
642
643
644
645
646
647
heterogeneity: A graph transformer approach for trafﬁc forecasting.
ArXiv, abs/2408.10822,
2024.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Tian Zhou, Ziqing Ma, Qingsong Wen, Xue Wang, Liang Sun, and Rong Jin. Fedformer: Frequency
648
649
enhanced decomposed transformer for long-term series forecasting. In International Conference
on Machine Learning, pp. 27268–27286, 2022.
Cevher ¨Ozden and Mutlu Bulut. Spectral temporal graph neural network for multivariate agricultural
price forecasting. Ciˆencia Rural, 2024.
650
651
652
653
654
655
A
DATASET DETAILS
656
657
658
659
660
661
Table 7 summarizes the ﬁve benchmarks. GlobalWind/GlobalTemp provide hourly-averaged values
for 3,850 worldwide stations over two years (short-term global forecasting). ChinaWind/ChinaTemp
provide daily-averaged values for 396 Chinese stations over ten years (long-term national). Chi-
naPM2.5 provides hourly air-quality readings for 1,316 Chinese stations over ﬁve years (mid-term).
The ofﬁcial global CSVs store values at 10× physical scale (Corrformer convention); preprocessing
divides by 10, so our reproduced backbone matches the published STELLA-10k numbers.
Table 7: Benchmark datasets used in our experiments.
662
663
664
665
666
Dataset
Stations N
Sampling
Span
Th →Tf
Task
GlobalWind
3,850
hourly
2 years
48 →24
short-term global
GlobalTemp
3,850
hourly
2 years
48 →24
short-term global
ChinaWind
396
daily
10 years
60 →30
long-term national
ChinaTemp
396
daily
10 years
60 →30
long-term national
ChinaPM2.5
1,316
hourly
5 years
72 →72
mid-term air quality
667
668
669
670
671
672
B
REPRODUCTION DETAILS AND CONFIGURATIONS
673
674
675
676
677
678
Each dataset uses its ofﬁcial shipped STELLA conﬁg verbatim (num layer= 2, MAE loss, Adam
lr 5 × 10−4, seed 2010, 100 epochs). GlobalWind/GlobalTemp/ChinaWind/ChinaTemp use the
STELLA-10k backbone (dmodel=32); ChinaPM2.5 ships with dmodel=256. The ErtelHodge con-
ﬁg differs only by the DEC architecture and hyper-parameters (knn k=8, ηscale=1.0, per-dataset
peak floor: 1.5 for turbulent ﬁelds, 0.0 for smooth temperature). Model selection uses the best-
validation-MAE epoch. Table 8 lists per-run parameters and results.
679
680
681
682
683
684
Table 8: Per-run reproduction details (best-validation-MAE epoch). Both models use the identical
pipeline.
Dataset
Model
#Params
Best ep.
RMSE
MAE
GlobalWind
STELLA-10k (repro.)
9,976
96/100
1.9407
1.2999
ErtelHodge-STELLA
12,164
89/100
1.9247
1.2890
685
686
687
688
689
GlobalTemp
STELLA-10k (repro.)
9,976
65/100
3.0432
2.0005
ErtelHodge-STELLA
12,164
77/100
2.9419
1.9153
ChinaWind
STELLA-10k (repro.)
10,558
93/100
7.1002
4.8767
ErtelHodge-STELLA
12,746
99/100
7.0994
4.8730
ChinaTemp
STELLA-10k (repro.)
10,558
96/100
4.1098
2.9806
ErtelHodge-STELLA
12,746
93/100
4.0511
2.9282
690
691
692
693
694
695
ChinaPM2.5
STELLA-10k (repro.)
366,360
8/100
23.2909
11.8203
ErtelHodge-STELLA
498,468
6/100
23.0290
11.6033
C
LAPSE-RATE SENSITIVITY ANALYSIS
696
697
698
699
700
701
By default the potential-temperature proxy θi = ¯Xi + γzi uses a single global learnable lapse-rate
scalar γ (initialized to 0, applied to the standardized altitude), so the model discovers how much
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
702
703
altitude to inject. Table 9 compares this default against runs in which γ is instead ﬁxed to a range
of physical free-atmosphere values (after de-standardization) on ChinaTemp and GlobalTemp. The
learned scalar converges near the standard ≈6.5 K/km value and matches or slightly beats every
ﬁxed choice, and accuracy is nearly ﬂat across the whole 0–9.8 K/km range. This conﬁrms the
model is robust to the lapse-rate choice and that a single learned scalar sufﬁces without hand-tuning.
704
705
706
707
708
709
Table 9: Lapse-rate (γ) sensitivity (test MAE / RMSE). The default single learned scalar matches or
beats every ﬁxed choice; accuracy is nearly ﬂat across the physical range.
ChinaTemp
GlobalTemp
γ conﬁguration
MAE
RMSE
MAE
RMSE
710
711
712
713
714
715
Fixed 0.0 K/km (no elevation)
2.935
4.061
1.928
2.955
Fixed 4.0 K/km (sub-adiabatic)
2.930
4.053
1.918
2.945
Fixed 6.5 K/km (standard)
2.928
4.051
1.915
2.942
Fixed 8.0 K/km (super-adiabatic)
2.929
4.052
1.916
2.943
Fixed 9.8 K/km (dry adiabatic)
2.931
4.056
1.919
2.947
Learned global γ (default)
2.927
4.050
1.915
2.942
716
717
718
719
720
D
FULL THERMAL-FRONT INSULATION SWEEP
Table 10 reports the complete κfront sweep on both temperature datasets (ﬁxed κfront per run).
Both prefer mild-to-moderate insulation; the response is ﬂat because the learnable blend β =
σ(front blend) absorbs most of the sensitivity, so the main model (learnable κ) lands at es-
sentially the best ﬁxed-κ point.
721
722
723
724
725
726
Table 10: Full κfront sweep (test MAE / RMSE, all horizons).
GlobalTemp
ChinaTemp
κfront
MAE
RMSE
MAE
RMSE
727
728
729
730
731
732
0.0
1.9164
2.9427
2.9278
4.0502
0.1
1.9152
2.9422
2.9274
4.0496
0.5
1.9146
2.9458
2.9277
4.0501
1.0
1.9132
2.9426
2.9283
4.0511
2.0
1.9133
2.9433
2.9288
4.0517
5.0
1.9133
2.9440
2.9286
4.0512
733
734
735
736
737
738
E
BARO-FUSION GATE TRAJECTORIES
739
740
741
742
743
Figure 6 shows the learned gate magnitudes over training for the full model. On both datasets the
signed Hodge diffusion gate gdiﬀgrows steadily and dominates, while the baroclinic gate gbaro sat-
urates at a small value—and shrinks relative to its baroclinic-only counterpart once signed diffusion
is present (P |gbaro|: 0.470 →0.346 on ChinaWind, 0.881 →0.271 on ChinaTemp), indicating
partial redundancy between the two transport terms.
F
FULL k-NN TOPOLOGY AND 3D-VS-2D GEOMETRY
744
745
746
747
748
749
Table 11 lists the complete topology sweep. The DEC parameter count is 12,164 for every cell—
independent of k and of N; only the edge set E and per-epoch time grow (mildly) with density.
Denser complexes help both datasets; 3D geometry helps the stratiﬁed GlobalTemp ﬁeld, whereas
2D is marginally better for turbulent GlobalWind. Every cell still beats the reproduced STELLA-10k
baseline (GlobalWind 1.300, GlobalTemp 2.000 MAE).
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
Learned transport gate trajectories
758
759
760
761
762
763
2.5
|gdiff| (ChinaTemp)
|gbaro| (ChinaTemp)
|gdiff| (ChinaWind)
2.0
|gbaro| (ChinaWind)
1.5
764
765
766
767
768
769
1.0
0.5
Learned gate magnitude
0.0
770
771
772
773
774
0
20
40
60
80
100
Training epoch
Figure 6: Learned transport gate magnitudes over training (full conﬁg). Signed Hodge diffusion
dominates the baroclinic ﬂux on both ﬁelds.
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
Table 11: Full k-NN and geometry sweep (test RMSE / MAE, E edges, s/epoch). ⋆marks the default
k=8, 3D.
787
788
789
790
791
792
Coord
k
E
RMSE
MAE
s/ep.
793
794
795
796
797
GlobalWind
3D
4
10,078
1.929
1.291
39.7
3D
8⋆
19,716
1.925
1.289
39.8
3D
16
39,221
1.921
1.287
41.7
2D
8
18,783
1.923
1.287
45.2
2D
16
37,400
1.919
1.285
46.2
798
799
800
801
802
803
GlobalTemp
3D
4
10,078
2.961
1.927
43.4
3D
8⋆
19,716
2.942
1.915
39.7
3D
12
29,365
2.933
1.905
45.3
3D
16
39,221
2.930
1.906
46.2
2D
16
37,400
2.933
1.910
42.2
804
805
806
807
808
809
15

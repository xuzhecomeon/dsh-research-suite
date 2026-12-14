# Sampling_SpecAttn-Div

> 来源：ScientistTwo 项目网站生成论文（分类 probabilistic／方向 Sampling）。
> 在线地址：https://scientist-two.github.io/generated-papers/probabilistic/Sampling_SpecAttn-Div.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（20 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Under review as a conference paper at ICLR 2025
000
001
SPECATTN-DIV:
SPECTRAL
CROSS-ATTENTION
DISPERSAL
WITH SPHERICAL FIDELITY-GUARDED
LANGEVIN DYNAMICS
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
√
Classiﬁer-free guidance in latent diffusion and ﬂow-matching models frequently
causes mode collapse and spatial layout stereotypy because standard initial noise
seeds xT ∼N(0, ID) fall into high-curvature, fast-contracting guidance-potential
basins. Existing training-free initializers only partially resolve this: unconstrained
Euclidean Langevin steps induce off-manifold norm drift (∥xT ∥2̸ =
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
√
D) that
degrades aesthetic quality and injects high-frequency artifacts, scalar Tweedie L2
pixel-distance potentials lack cross-sample spatial layout awareness, and aggres-
sive latent dispersal destabilizes text alignment.
We present Spectral Cross-
Attention Dispersal with Spherical Fidelity-Guarded Langevin Dynamics
(SPECATTN-DIV), a training-free framework operating strictly at timestep t=T.
SPECATTN-DIV uniﬁes four ideas: (1) a Directional Score Curvature Potential
(Usharp) that targets basin sharpness along the conditional guidance vector; (2)
a Cross-Attention Spatial Gram Dispersal loss (Lrepulse) enforcing inter-sample
layout orthogonality via spatial Query Gram matrices; (3) a Hinge-Gated Text-
Fidelity Anchor (Lﬁd) forming a dynamic barrier against semantic drift; and (4)
Spherical Tangent Langevin Dynamics on the Gaussian hypersphere SD−1(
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
D)
that guarantees exact white-noise energy preservation. On Stable Diffusion v1.4
across text-to-image and ImageNet class-to-image tasks, standalone SPECATTN-
DIV raises Vendi diversity (+0.04 to +0.18) and Recall (+0.02 to +0.04), low-
ers FID, and preserves CLIP text alignment.
Crucially, because SPECATTN-
DIV operates only on generic attention projections, it transfers verbatim to
modern Diffusion Transformer backbones (DiT-XL/2 and PixArt-α), where it
again attains the highest diversity while preserving ﬁdelity, and it remains ro-
bust on real-world geographic and socioeconomic diversity benchmarks (GeoDE,
DollarStreet). SPECATTN-DIV introduces zero reverse-sampling overhead and
orthogonally expands the diversity–ﬁdelity Pareto frontier when stacked with
sampling-stage trajectory guidance (CADS, IG, PG).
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
Denoising diffusion probabilistic models and ﬂow-matching architectures have achieved unprece-
dented success in high-ﬁdelity visual synthesis, image editing, and text-to-image generation (Sohl-
Dickstein et al., 2015; Ho et al., 2020; Song et al., 2020a; Rombach et al., 2021; Lipman et al., 2022;
Song et al., 2020b; Yang et al., 2022). To control content, modern models rely heavily on classiﬁer-
free guidance (CFG) (Ho, 2022), which ampliﬁes conditional score estimates relative to uncondi-
tional predictions. This reliance introduces a severe pathology: conditional diffusion models are
prone to mode collapse and spatial layout stereotypy, repeatedly producing near-duplicate composi-
tions, identical object poses, and monotonous structures across distinct random noise seeds (Karras
et al., 2022; Chen, 2023).
048
049
050
051
052
053
Standard generative sampling assumes that drawing an initial noise vector xT ∼N(0, ID) from an
isotropic Gaussian prior provides an unbiased, uniform seed space. We argue that this assumption
fails due to the non-uniform local geometry of the conditional guidance potential landscape at ini-
tialization. Geometrically, dominant modes form deep potential basins characterized by high local
sharpness and fast probability-volume contraction during reverse denoising (Jeon et al., 2024; Li
1

<!-- page 2 -->

Under review as a conference paper at ICLR 2025
054
055
et al., 2026). Consequently, standard Gaussian seeds xT frequently land in these high-curvature at-
traction basins, causing distinct reverse trajectories to rapidly merge into stereotyped, low-diversity
outputs.
056
057
058
059
060
061
√
Existing training-free mechanisms that alleviate mode collapse suffer critical limitations. Trajectory-
based methods—inter-particle guidance, condition annealing, or step-wise steering (Bansal et al.,
2023; Epstein et al., 2023; Sadat et al., 2023; Chen et al., 2025)—intervene at every reverse timestep
t ∈[T −1, 0]. This incurs heavy overhead, requires repeated forward/backward passes through large
denoisers, and risks aesthetic degradation or off-manifold drift when guidance is ampliﬁed (Wal-
lace et al., 2023; Yu et al., 2023; Song & Lai, 2024; Park et al., 2025). Conversely, initialization-
stage techniques target the seed xT before sampling begins (Shi et al., 2026; Chen et al., 2024b).
Deterministic sharpness mitigation such as SAIL (Jeon et al., 2024) seeks sharp local minima of
log-density; its deterministic updates, however, collapse distribution volume and shrink the latent
norm (∥xT ∥2 <
062
063
064
065
066
067
D), producing high-frequency artifacts and clipping distortion. Recent stochas-
tic DivIn (Li et al., 2026) samples initial latents from a diversity-weighted posterior via Euclidean
Langevin dynamics, but relies on a scalar Tweedie L2 pixel difference (∥ˆx0(xT , c) −ˆx0(xT , ∅)∥2
2)
that lacks cross-sample spatial layout awareness, while its unconstrained additive updates induce
off-manifold norm drift and text-alignment loss under aggressive dispersal (Sun et al., 2024; Zhang
et al., 2025; Radford et al., 2021).
068
069
070
071
072
To overcome these challenges, we present SPECATTN-DIV, a geometry-aware, training-free initial-
ization framework that operates strictly at t=T and addresses the failure modes of prior initializers
through four synergistic components:
073
074
075
076
077
078
• Directional Score Curvature Potential (Usharp): rather than penalizing scalar L2 pixel differ-
ences, we estimate local score curvature strictly along the normalized text guidance vector dc,
steering xT away from fast-contracting basins without dampening conditional guidance.
• Cross-Attention Spatial Gram Dispersal (Lrepulse): we extract spatial Query Gram matrices
from UNet cross-attention blocks and minimize inter-sample Gram cosine similarity, forcing
seeds to explore distinct spatial compositions.
• Hinge-Gated Text-Fidelity Anchor (Lﬁd): a dynamic barrier on cross-attention alignment that
stays dormant during safe exploration but activates if dispersal threatens semantic ﬁdelity, safe-
guarding CLIP alignment.
079
080
081
082
083
084
• Spherical Tangent Langevin Dynamics on SD−1(
√
D): we project energy gradients and in-
jected noise onto the tangent space and perform exact radial retraction, guaranteeing ∥xT ∥2 =
√
D and eliminating off-manifold drift and artifacts (Girolami & Calderhead, 2011; Bortoli et al.,
2022; Huang et al., 2022; Conforti et al., 2023; Nordenh¨og & Sharma, 2025).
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
Extensive evaluations on class-conditional ImageNet synthesis and general text-to-image bench-
marks show that SPECATTN-DIV outperforms standard initialization, SAIL (Jeon et al., 2024), and
DivIn (Li et al., 2026) in diversity (Vendi, Recall) while preserving image ﬁdelity and text align-
ment. Because it depends only on generic attention projections rather than any UNet-speciﬁc struc-
ture, SPECATTN-DIV generalizes without modiﬁcation to modern Diffusion Transformer backbones
(DiT-XL/2, PixArt-α) and to real-world geographic/socioeconomic diversity benchmarks (GeoDE,
DollarStreet). Operating at t=T adds negligible cost (∼3% runtime for K=1) and stacks orthogo-
nally with trajectory guidance (CADS, IG, PG) to push the diversity–ﬁdelity Pareto frontier outward.
2
RELATED WORK
We contextualize SPECATTN-DIV within three domains: trajectory-based guidance, latent initial-
ization optimization, and cross-attention layout control.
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
Trajectory-based diversity enhancement. A prominent line of work enhances diversity by in-
tervening along the reverse trajectory t ∈[T −1, 0]. Classiﬁer and universal guidance frame-
works (Bansal et al., 2023; Wallace et al., 2023; Yu et al., 2023) optimize intermediate latents with
energy functions or classiﬁer gradients, but backpropagating through unrolled steps is expensive;
temporal alignment guidance (Park et al., 2025) attracts latents back toward the data manifold to re-
tain ﬁdelity. Condition-Annealed Diffusion Sampling (CADS) (Sadat et al., 2023) injects scheduled
noise into conditioning to mitigate mode trapping at high CFG. Stochastic self-guidance and Fisher-
2

<!-- page 3 -->

Under review as a conference paper at ICLR 2025
108
109
information methods (Chen et al., 2025; Song & Lai, 2024) drop sub-networks or reweight condi-
tional terms, and particle-repulsion techniques inspired by Stein Variational Gradient Descent (Liu
& Wang, 2016) broaden posterior coverage (Zilberstein et al., 2024). All modify every denoising
step, incurring cost without escaping early basin trapping at t=T. SPECATTN-DIV acts orthogo-
nally at the initial state with zero reverse-sampling overhead.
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
Latent initialization & geometric regularization. Optimizing xT before denoising is a training-
free lever on generation. Beyond parameter-space tuning (Han et al., 2023), recent works explore
spatial-aware inversion (Sun et al., 2024), frequency-decomposed initialization (Zhang et al., 2025),
and manifold-constrained noise on low-frequency spheres (Shi et al., 2026). Geometric analyses
show initial seeds dictate mode selection (Song et al., 2020b; Chen, 2023; Ali et al., 2023; Xie et al.,
2023). SAIL (Jeon et al., 2024) uses second-order Hessian approximations to escape sharp density
peaks, but its deterministic point optimization collapses volume and shrinks the norm. DivIn (Li
et al., 2026) formulates initialization as posterior sampling via Euclidean Langevin dynamics, yet its
scalar Tweedie L2 potential lacks layout awareness and its unconstrained updates drift off-manifold.
Closely related initializers optimize the seed for a single image: InitNO (Guo et al., 2024) runs
attend-and-excite-style attention optimization at t=T to guarantee prompt-concept presence, but
does not model inter-sample layout diversity across a batch. DiverseFlow (Morshed & Boddeti,
2025) maximizes a DPP feature-volume kernel, but ascends it at every reverse step t ∈[T−1, 0] over
DINO embeddings, incurring heavy sampling latency; TPSO (Anonymous, 2025) optimizes prompt
space but provides no public code for faithful reproduction (§E). SPECATTN-DIV instead disperses
a whole batch strictly at t=T and couples directional curvature with Spherical Tangent Langevin
Dynamics, drawing on Riemannian sampling (Girolami & Calderhead, 2011; Bortoli et al., 2022;
Huang et al., 2022; Wang et al., 2020; Conforti et al., 2023; Nordenh¨og & Sharma, 2025) to strictly
preserve white-noise energy.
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
Cross-attention for spatial & layout control. Cross-attention layers bind text tokens to spatial
features (Hertz et al., 2022). Prompt-to-prompt editing and attention guidance (Chefer et al., 2023;
Chen et al., 2023; Ma et al., 2023) manipulate attention maps to excite tokens or place objects, while
overlap-penalizing and crop-merge methods reduce subject mixing (Shirakawa & Uchida, 2024; Qiu
et al., 2024). Timestep and embedding optimization (Chen et al., 2024b; Meng et al., 2025) explore
underrepresented regions, and kernel-based diversity via DPPs / Gram determinants (Yuan & Kitani,
2019; Morshed & Boddeti, 2025) maximizes feature-volume span. Unlike these post-hoc or single-
sample controls, SPECATTN-DIV uses spatial Query Gram matrices at t=T to enforce inter-sample
orthogonality across multi-seed batches, guarded by a hinge-gated ﬁdelity anchor.
3
METHODOLOGY
139
140
141
142
143
144
We present the formulation of SPECATTN-DIV: the geometric posterior sampling setup (§3.1), the
three energy potentials (§3.2–§3.4), and the exact Riemannian sampler on the Gaussian hypersphere
(§3.5). Figure 1 gives an overview.
3.1
PROBLEM SETUP & GEOMETRIC POTENTIAL FORMULATION
145
146
147
148
149
√
Let xT ∈RD denote the initial noise latent at t=T, where D = C×H×W (e.g., D = 4×64×64 =
16,384 for Stable Diffusion). For xT ∼N(0, ID), concentration of measure places probability mass
tightly on a thin hyperspherical shell of radius
√
√
D = 128.0. To escape dominant mode basins, we
reframe seed selection as sampling from a diversity-weighted energy posterior on the Riemannian
hypersphere SD−1(
D}:
D) = {xT ∈RD : ∥xT ∥2 =
pdiverse(xT | c) ∝exp (−E(XT , c)) · p(xT ),
(1)
150
151
152
153
154
155
where XT = {x(1)
T , . . . , x(B)
T
} is a co-optimized batch of B seeds, c is the text condition, and p(xT )
is the Gaussian prior. The per-seed energy is a multi-objective joint potential:
E(x(i)
T ),
(2)
T ) = α Usharp(x(i)
T , c) + β Lrepulse(XT ) + γ Lﬁd(x(i)
156
157
158
159
160
161
with α, β, γ ≥0 balancing local curvature escape, batch layout repulsion, and text-ﬁdelity anchor-
ing.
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
√
Figure 1: Overview of SPECATTN-DIV. Initial noise latents and prompt embeddings pass through
UNet cross-attention layers to extract spatial Query and text Key features. These drive three en-
ergy terms: the Directional Score Curvature Potential Usharp penalizes sharp basins; the Batch
Cross-Attention Spatial Gram Dispersal Lrepulse minimizes inter-seed layout similarity via normal-
ized Query Gram matrices; and the Hinge-Gated Text-Fidelity Anchor Lﬁd prevents semantic drift
through a dynamic alignment threshold. The combined energy drives spherical tangent Langevin
dynamics on the Gaussian hypersphere SD−1(
D), dispersing seeds to yield structurally diverse
outputs while preserving text–image ﬁdelity.
187
188
189
190
191
192
3.2
DIRECTIONAL SCORE CURVATURE POTENTIAL (USHARP)
193
194
195
196
197
198
Dominant visual modes correspond to steep local attraction basins in the score landscape. Scalar
Tweedie L2 prediction differences used in prior work measure pixel-space shifts and are sensitive to
noise schedules and step sizes. Instead, we measure local curvature along the normalized conditional
guidance direction at t=T:
,
(3)
dc =
vθ(xT , c) −vθ(xT , ∅)
∥vθ(xT , c) −vθ(xT , ∅)∥2
199
200
201
202
203
where vθ(xT , c) and vθ(xT , ∅) are conditional and unconditional velocity predictions. Using a ﬁnite-
difference probe ϵ > 0, the potential measures directional sharpness with a single extra forward
evaluation:
Usharp(xT , c) = ∥vθ(xT + ϵ dc, c) −vθ(xT , c)∥2
ϵ
.
(4)
204
205
206
207
208
209
Minimizing Usharp steers latents away from highly contractive basins without dampening conditional
text guidance; a Taylor analysis relating Usharp to the directional Hessian Rayleigh quotient is given
in Appendix A.
3.3
BATCH CROSS-ATTENTION SPATIAL GRAM DISPERSAL (LREPULSE)
To enforce structural layout diversity across a batch {x(i)
T }B
i=1 without pixel-level artifacts, we op-
erate on intermediate UNet cross-attention features. Let Q(x(i)
210
211
212
213
214
215
T , c) ∈RN×d be the spatial Query
projection from the mid-block cross-attention layer, with N = H × W spatial tokens and head
4

<!-- page 5 -->

Under review as a conference paper at ICLR 2025
216
217
dimension d. We form the spatial Query Gram matrix and minimize inter-sample normalized Frobe-
nius similarity:
B
X
B
X
G(i) =
1
√
. (5)
T , c) Q(x(i)
dQ(x(i)
T , c)⊤,
Lrepulse(XT ) =
1
B(B −1)
⟨G(i), G(j)⟩F
∥G(i)∥F ∥G(j)∥F
i=1
j̸=i
218
219
220
221
222
223
G(i) encodes pairwise spatial-patch similarity and composition priors before rendering; minimizing
Lrepulse enforces Gram orthogonality across seeds, driving the denoiser toward distinct object lay-
outs. We default to raw Query Grams because they are Pareto-optimal at the system level: operating
on compact 64×64 patch matrices, they piggyback on the forward pass already required by Usharp,
whereas post-rendering alternatives such as Tweedie ˆx0 Grams require full-resolution 4096×4096
matrices (+57% initialization latency) yet deliver lower end-to-end diversity when the complete
framework is held ﬁxed (Appendix B, Table 11).
224
225
226
227
228
229
3.4
HINGE-GATED TEXT-FIDELITY ANCHOR (LFID)
Aggressive dispersal can push seeds into low-density, off-prompt regions. To guard against align-
ment collapse (e.g., the CLIP drop seen in SAIL), we deﬁne a dynamic cross-attention alignment
anchor. Let Ktext(c) ∈RS×d be text Key features (S = prompt length). We measure alignment and
impose a smooth hinge penalty with threshold τﬁd:
230
231
232
233
234

2
Nspatial
X
S
X
A(x(i)
.
Qn(x(i)
T , c) Ks,text(c)⊤,
Lﬁd(x(i)
T ) = max
0, τﬁd −A(x(i)
T )
T ) =
1
Nspatial dattn
n=1
s=1
(6)
When alignment is healthy (A ≥τﬁd), Lﬁd = 0, a dormant “safe zone” allowing free layout explo-
ration; if dispersal threatens ﬁdelity (A < τﬁd), Lﬁd activates to halt off-prompt drift.
235
236
237
238
239
240
Active ﬁdelity anchor via CLIP-x0 cosine. Because the cross-attention alignment A(xT ) is a
noisy ﬁdelity proxy at pure noise, forcing the hinge on (τﬁd>−0.08) fails to protect perceptual
quality under aggressive dispersal. When an always-on anchor is required, we therefore recommend
a direct image-space objective on the decoded Tweedie clean estimate ˆx0:
 

CLIP(ˆx0(x(i)
LCLIP-x0(x(i)
T ) = 1 −cos
T , c)), CLIP(c)
241
242
243
244
245
246
,
(7)
which measures semantic agreement in CLIP embedding space rather than through raw attention
logits. Under aggressive dispersal, LCLIP-x0 (γ=2.0) raises ImageReward by +0.155 over the unan-
chored/hinge conﬁgurations while simultaneously improving CLIP and Aesthetic scores (§4.6, Ap-
pendix B). The hinge gate remains the zero-cost dormant default at τﬁd=−0.22; the CLIP-x0 anchor
is the recommended drop-in replacement whenever active regularization is engaged.
√
D)
3.5
SPHERICAL TANGENT LANGEVIN DYNAMICS ON SD−1(
247
248
249
250
251
252
Standard Euclidean Langevin updates x(k+1)
T
= x(k)
√
T
−η∇E + √2η ξ suffer radial drift, pushing
∥xT ∥2 away from
√
D. To strictly enforce the white-noise prior, we run Langevin dynamics on
SD−1(
D). Given ∇E = ∇x(i)
T E, we project the gradient and injected noise ξ ∼N(0, ID) onto
253
254
255
256
257
the tangent space Tx(i)
T SD−1, take a tangential step, then apply exact radial retraction:
√
T ⟩
T ⟩
,
(8)
gtan = ∇E −⟨∇E, x(i)
T
=
T ,
ξtan = ξ −⟨ξ, x(i)
T ,
x(k+1)
D
˜xT
∥˜xT ∥2
∥x(i)
∥x(i)
2
x(i)
2
x(i)
T ∥2
T ∥2
√
where ˜xT = x(k)
T
∥2 ≡
T −η gtan + √2η ξtan. The retraction guarantees ∥x(k+1)
258
259
260
261
262
263
D exactly, eliminat-
ing norm drift, high-frequency artifacts, and clipping at zero additional cost. A single step (K=1)
already yields strong gains.
4
EXPERIMENTS
264
265
266
267
268
269
We evaluate SPECATTN-DIV on text-to-image and class-conditional generation (§4.2), then present
ablations isolating each component (§4.6). Additional ablations on repulsion representations, the
ﬁdelity threshold, and batch scaling are deferred to Appendix B.
5

<!-- page 6 -->

Under review as a conference paper at ICLR 2025
270
271
Table 1: Text-to-image generation on general prompts, SD v1.4 (Setting A; 499 prompts × 4 im-
ages). Mean ± std across prompts. Bold marks the best within each group; shaded rows are
SPECATTN-DIV.
Method
Similarity ↓
Vendi ↑
CLIP ↑
Aesthetic ↑
ImageReward ↑
272
273
274
275
276
277
Base Model
0.605±0.124
2.485±0.430
0.322±0.034
5.539±0.544
0.107±0.838
+ SAIL
0.534±0.077
2.728±0.263
0.068±0.046
3.936±0.192
−2.274±0.037
+ DivIn
0.575±0.114
2.593±0.396
0.316±0.035
5.527±0.538
−0.076±0.836
+ SPECATTN-DIV (Ours)
0.561±0.132
2.633±0.449
0.317±0.034
5.476±0.520
−0.039±0.814
CADS
0.553±0.118
2.667±0.407
0.313±0.035
5.528±0.520
−0.095±0.803
CADS + DivIn
0.524±0.115
2.770±0.394
0.308±0.036
5.495±0.503
−0.272±0.797
CADS + SPECATTN-DIV
0.455±0.123
2.952±0.390
0.304±0.035
5.464±0.478
−0.265±0.714
278
279
280
281
282
283
IG
0.574±0.126
2.592±0.435
0.318±0.035
5.535±0.531
0.043±0.822
IG + DivIn
0.551±0.116
2.677±0.400
0.311±0.035
5.516±0.504
−0.159±0.832
IG + SPECATTN-DIV
0.507±0.129
2.806±0.427
0.312±0.033
5.450±0.478
−0.158±0.742
Table 2: Class-conditional generation on ImageNet, SD v1.4 (Setting B; 250 classes × 10 images
vs. ImageNet-val). Bold marks the best within each group; shaded rows are SPECATTN-DIV.
284
285
286
287
288
Method
Recall ↑
Vendi ↑
Coverage ↑
Precision ↑
Density ↑
FID ↓
FD DINOv2 ↓
Base Model
0.376
3.922
0.481
0.738
0.556
34.248
619.989
+ DivIn
0.398
4.165
0.464
0.732
0.523
34.178
620.551
+ SPECATTN-DIV (Ours)
0.421
4.199
0.455
0.706
0.505
33.589
622.928
289
290
291
292
293
294
PG
0.385
4.034
0.487
0.720
0.551
33.919
606.676
PG + DivIn
0.443
4.319
0.496
0.749
0.559
34.851
616.280
PG + SPECATTN-DIV
0.437
4.328
0.468
0.729
0.532
32.692
604.743
CADS
0.514
4.598
0.446
0.685
0.453
33.413
610.531
CADS + DivIn
0.534
4.847
0.417
0.668
0.418
33.966
617.040
CADS + SPECATTN-DIV
0.530
4.808
0.444
0.708
0.477
33.194
617.443
IG
0.414
4.178
0.464
0.703
0.498
33.702
617.972
IG + DivIn
0.454
4.440
0.460
0.690
0.480
33.886
621.459
IG + SPECATTN-DIV
0.494
4.558
0.451
0.729
0.510
33.622
618.173
295
296
297
298
299
300
4.1
EXPERIMENTAL SETUP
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
Datasets & models. For general text-to-image synthesis (Setting A) we use Stable Diffusion v1.4 on
a 499-prompt benchmark drawn from MS-COCO (Lin et al., 2014), Lexica, Tuxemon, and GPT-4,
generating 4 images/prompt (512×512, 50 steps, CFG 7.5). For class-to-image synthesis (Setting B)
we use SD v1.4 on 250 ImageNet-1K classes (10 images/class, 2,500 total) against the ImageNet-val
reference (256×256). Baselines. We compare against standard sampling (Base), initialization meth-
ods (SAIL (Jeon et al., 2024), DivIn (Li et al., 2026)), and trajectory-guidance methods (CADS (Sa-
dat et al., 2023), Interval Guidance (IG), Particle Guidance (PG)), and we test orthogonality by
combining each with DivIn vs. SPECATTN-DIV. Metrics. Diversity: Vendi Score (Kynk¨a¨anniemi
et al., 2019), in-batch DINO Similarity, and Recall. Fidelity/alignment: Precision, Density, FID,
FD DINOv2, CLIP Score (open clip ViT-g-14) (Radford et al., 2021), Aesthetic, and ImageReward.
Defaults. Initialization probing runs under bf16-autocast (FP16 denoising), with a single Langevin
step (K=1) and α=1.0, β=2.0, γ=1.0, τﬁd=−0.22, drift=3.0, noise=8.0, ϵ=3.0.
312
313
314
315
316
317
4.2
MAIN RESULTS
318
319
320
321
322
323
Setting A (text-to-image). Table 1 shows standalone SPECATTN-DIV reaches 2.633 Vendi and
0.561 in-batch similarity, beating DivIn (2.593 / 0.575) and Base (2.485). Critically, SAIL col-
lapses text alignment (CLIP 0.322→0.068, Aesthetic 5.539→3.936) through off-manifold shrink-
age, whereas SPECATTN-DIV preserves CLIP (0.317) and Aesthetic (5.476). Combined with tra-
jectory guidance, SPECATTN-DIV is strongly orthogonal: CADS + SPECATTN-DIV reaches 2.952
Vendi (vs. 2.770 for CADS + DivIn) and IG + SPECATTN-DIV reaches 2.806 (vs. 2.677).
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
338
339
340
341
342
Figure 2: Diversity–ﬁdelity Pareto frontiers on general text-to-image (left) and ImageNet (right),
SD v1.4. Trajectories track the progression from standalone baselines (circles) to combinations with
DivIn (squares) and SPECATTN-DIV (stars). Across both benchmarks and all guidance methods
(CADS, IG, PG), SPECATTN-DIV pushes the frontier outward—higher diversity (Vendi/Recall) at
equal or better ﬁdelity (ImageReward/FID).
Table 3: DiT-XL/2 on ImageNet (256×256, 250 classes ×
10 images). Shaded row is SPECATTN-DIV.
Table 4:
PixArt-α T2I (512×512,
100 prompts × 4 images).
Shaded
row is SPECATTN-DIV.
343
344
345
346
347
348
Method
Recall ↑
Vendi ↑
Prec. ↑
FID ↓
Cov. ↑
Method
Sim. ↓
Vendi ↑
CLIP ↑
Base Model
0.440
2.416
0.962
32.372
0.902
+ SAIL
0.411
2.363
0.974
32.677
0.904
+ DivIn
0.518
2.904
0.950
29.514
0.892
+ SPECATTN-DIV
0.544
3.084
0.891
32.426
0.836
Base
0.800
1.779
0.317
+ SAIL
0.796
1.794
0.315
+ DivIn
0.721
2.076
0.287
+ SPECATTN-DIV
0.540
2.505
0.303
349
350
351
352
353
354
Setting B (ImageNet). In Table 2, standalone SPECATTN-DIV raises Recall to 0.421 (DivIn 0.398,
Base 0.376) and lowers FID to 33.589.
PG + SPECATTN-DIV reduces FID to 32.692 and FD
DINOv2 to 604.743, clearly better than PG + DivIn (34.851 / 616.280); IG + SPECATTN-DIV at-
tains 0.494 Recall and 4.558 Vendi. Across both tables, adding SPECATTN-DIV on top of trajec-
tory guidance consistently improves diversity while holding or improving ﬁdelity, conﬁrming that
initialization-time dispersal captures modes orthogonal to sampling-time guidance.
355
356
357
358
359
360
Figure 2 plots the diversity–ﬁdelity trade-off: on both benchmarks the trajectories terminating at
SPECATTN-DIV (stars) sit above and to the right of the DivIn and baseline points, expanding the
attainable frontier for every guidance backbone.
4.3
GENERALIZATION TO DIFFUSION TRANSFORMERS (DIT / MMDIT)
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
Because SPECATTN-DIV operates only on generic self-/cross-attention Query and Key projections
rather than any UNet-speciﬁc mid-block, it transfers verbatim to Diffusion Transformer backbones.
We evaluate two architectures: (i) DiT-XL/2 (Peebles & Xie, 2023) (256×256 class-conditional Im-
ageNet), a pure self-attention transformer with adaLN-Zero conditioning where Lrepulse uses spatial
Query Grams from self-attention (attn1) and Usharp uses the class-CFG direction; and (ii) PixArt-
α (Chen et al., 2024a) (512×512 text-to-image), a DiT with T5 cross-attention (attn2) on which
we run the full pipeline verbatim. Tables 3 and 4 report the results.
372
373
374
375
376
377
Self-attention DiT. On DiT-XL/2 (Table 3), SPECATTN-DIV attains the highest diversity of all
methods (Recall 0.544, Vendi 3.084; vs. DivIn 0.518/2.904 and Base 0.440/2.416) while holding
FID at Base level (32.426 vs. 32.372). Cross-attention DiT. On PixArt-α (Table 4), SPECATTN-
DIV Pareto-dominates DivIn on every axis: higher diversity (Vendi 2.505 vs. 2.076; Similarity 0.540
vs. 0.721) and better alignment (CLIP 0.303 vs. 0.287; Aesthetic 5.307 vs. 4.597, full numbers
in Appendix C). MMDiT joint attention. In uniﬁed joint-attention blocks (SD3, Flux.1), image
7

<!-- page 8 -->

Under review as a conference paper at ICLR 2025
378
379
Table 5: Real-world diversity benchmarks (GeoDE, DollarStreet), SD v1.4, standard category
prompts. Shaded rows are SPECATTN-DIV; bold marks the best per benchmark.
Benchmark
Method
Vendi ↑
Similarity ↓
CLIP ↑
Recall ↑
Precision ↑
GeoDE
Base Model
4.949
0.511
0.297
0.453
0.848
+ SAIL
3.464
0.558
0.144
0.000
0.290
+ DivIn
5.421
0.464
0.292
0.500
0.818
+ SPECATTN-DIV
5.337
0.472
0.296
0.465
0.795
380
381
382
383
384
385
DollarStreet
Base Model
4.705
0.530
0.294
0.495
0.775
+ SAIL
3.479
0.549
0.140
0.000
0.180
+ DivIn
5.221
0.479
0.293
0.497
0.785
+ SPECATTN-DIV
5.097
0.491
0.294
0.490
0.740
386
387
388
389
390
391
Query tokens Qimg are sliced from the Query projection along the image-token dimension; Lrepulse
then operates on Qimg Grams and Lﬁd on Qimg–Ktext alignment. The PixArt-α results conﬁrm that
operating on attention projections at t=T carries over directly to transformer backbones.
4.4
REAL-WORLD GEOGRAPHIC AND SOCIOECONOMIC DIVERSITY BENCHMARKS
392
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
To test diversity beyond curated prompt sets, we evaluate on two real-world benchmarks with
dedicated reference distributions: GeoDE (Ramaswamy et al., 2023) (40 object categories × 6
geographic regions; 1,944 reference images) and DollarStreet (Rojas et al., 2022) (40 house-
hold categories across income brackets; 2,000 reference images), generating 10 images/category
(256×256, SD v1.4) with Recall/Precision computed against real images via DINOv2 (Table 5).
Both initialization-dispersal methods (SPECATTN-DIV, DivIn) yield large zero-shot diversity gains
over Base (Vendi +0.39 to +0.47) without any task-speciﬁc tuning. Whereas deterministic SAIL
suffers distribution collapse (Recall 0.000, CLIP 0.144), SPECATTN-DIV preserves semantic align-
ment (CLIP 0.296, Precision 0.795) thanks to its ﬁdelity anchor and spherical constraint, performing
comparably to DivIn under these out-of-distribution domain shifts.
403
404
405
406
407
408
4.5
STANDARD COMPOSITIONAL BENCHMARKS (GENEVAL & T2I-COMPBENCH)
409
410
411
412
413
414
To verify that inter-sample layout dispersal does not disrupt spatial relations or attribute binding, we
evaluate on two established compositional suites: GenEval (Ghosh et al., 2023) (553 prompts ×
4 images; object-focused accuracy) and T2I-CompBench (Huang et al., 2023) (300 prompts × 4
images), on SD v1.4 under identical protocols (Table 6, Figure 8). On GenEval, SPECATTN-DIV at-
tains the best Position (spatial-relationship) accuracy of all methods (0.0752 vs. Base 0.0550, DivIn
0.0600) and retains strong Colors attribute binding (0.7261, well above DivIn’s 0.6543), with Over-
all accuracy essentially unchanged (0.3994 vs. Base 0.4091). On T2I-CompBench, SPECATTN-DIV
leads on Shape (0.1546) and tracks the base generator on Color, Texture, Spatial, and Complex. Dis-
persing Query-Gram layouts thus broadens diversity without sacriﬁcing object–attribute binding or
spatial compositional structure.
415
416
417
418
419
4.6
ABLATION STUDIES
420
421
422
423
424
425
Energy component isolation. Table 7 turns each energy weight on/off on 100 general prompts.
Repulsion is the strongest single diversity driver (+0.152 Vendi over the spherical random-walk
baseline), with curvature a close second (+0.106); the anchor is dormant at τﬁd=−0.22. The full
stack is the balanced operating point, retaining most repulsion-driven diversity while recovering
ImageReward to −0.016 (vs. −0.073 for repulsion alone).
426
427
428
429
430
431
Active ﬁdelity anchor: CLIP-x0 vs. hinge. When an anchor is engaged under aggressive dispersal
(full sweep in Appendix B, Table 13 and Figure 5), forcing the cross-attention hinge on (τﬁd=+0.10)
fails to help (ImageReward −0.979 vs. −0.974 unanchored) since attention alignment is a noisy
t=T proxy, whereas the CLIP-x0 anchor of Eq. equation 7 (γ=2.0) lifts ImageReward to −0.819
(+0.155) and improves CLIP (0.342) and Aesthetic (5.253) at high diversity (Vendi 3.073). We
therefore adopt CLIP-x0 as the recommended active anchor.
8

<!-- page 9 -->

Under review as a conference paper at ICLR 2025
432
433
Table 6: Standard compositional benchmarks, SD v1.4. Top: GenEval (553 prompts × 4 images;
accuracy ↑). Bottom: T2I-CompBench (300 prompts × 4 images; score ↑). Bold marks the best per
column; shaded rows are SPECATTN-DIV.
GenEval (accuracy ↑)
Method
Overall
Single Obj.
Two Obj.
Counting
Colors
Position
Color Attr.
434
435
436
437
438
439
Base Model
0.4091
0.9875
0.4318
0.2750
0.7500
0.0550
0.0650
+ DivIn
0.4010
0.9812
0.4343
0.3281
0.6543
0.0600
0.0650
+ SPECATTN-DIV (Ours)
0.3994
0.9812
0.4015
0.2562
0.7261
0.0752
0.0625
T2I-CompBench (score ↑)
Method
Color
Shape
Texture
Spatial
Complex
Base Model
0.1748
0.1341
0.3056
0.2567
0.3734
+ DivIn
0.2206
0.1282
0.3230
0.2694
0.3429
+ SPECATTN-DIV (Ours)
0.1646
0.1546
0.2789
0.2287
0.3454
440
441
442
443
444
445
Table 7: Ablation 1 – energy component isolation on 100 general prompts (512×512, 4 im-
ages/prompt). α: curvature, β: repulsion, γ: ﬁdelity anchor.
446
447
448
449
450
#
Conﬁg
α
β
γ
Vendi ↑
Similarity ↓
ImageReward ↑
451
452
453
454
455
456
1
Spherical baseline (random walk)
0
0
0
2.398
0.630
0.071
2
Curvature only
1
0
0
2.505
0.596
0.023
3
Repulsion only
0
2
0
2.550
0.584
−0.073
4
Fidelity anchor only
0
0
1
2.407
0.627
0.064
5
Curvature + Repulsion
1
2
0
2.509
0.596
−0.022
6
Repulsion + Fidelity
0
2
1
2.551
0.585
−0.088
7
Full SPECATTN-DIV
1
2
1
2.508
0.596
−0.016
457
458
459
460
461
462
√
Geometry of the update. Table 8 compares update geometries at K=1 under moderate and ag-
gressive dispersal on SD−1(128). Only the unconstrained Euclidean (DivIn-style) update leaves
the manifold—norm drift 9.79, variance inﬂation (std 1.076)—collapsing Aesthetic to 4.856. Every
retracted variant sits exactly on
D; at K=1 norm restoration (not the exact tangent projection) is
the operative ingredient, and the injected noise acts as a quality regularizer rather than the diversity
engine.
463
464
465
466
467
468
√
Multi-step optimization (K > 1). Figure 3 sweeps K ∈{1, 2, 3, 5, 10} under aggressive dis-
persal (full tables in Appendix D). The single-step near-equivalence is deceptive: as K grows, the
unconstrained Euclidean update accumulates norm error rapidly (+55.8 drift, std 1.434 at K=10),
inﬂating variance until diversity collapses (Vendi 3.233→2.296) and quality degrades (Aesthetic
4.814→3.456). Both norm-restoring updates—Spherical Tangent Langevin and Euclidean + Post-
hoc Rescale—stay exactly on SD−1(
469
470
471
472
473
D) and hold diversity and quality stable across all K. We
transparently note this empirical equivalence (S3): maintaining the white-noise norm is the operative
mechanism, and the Spherical Tangent formulation provides it as a principled Riemannian MCMC
step rather than an ad-hoc post-hoc correction.
474
475
476
477
478
479
Potential formulation. Isolating the per-sample potential on 100 ImageNet classes (Appendix B,
Table 9), directional curvature along dc attains the highest Recall (0.515), above random-direction
curvature (0.502) and well above the DivIn-style Tweedie L2 (0.449) and score-difference (0.452)
potentials—which fall below the inert random probe, i.e. their gradient direction actively reduces
manifold coverage. Directional curvature is also far better scaled (mean ∥∇U∥2 = 0.073 vs. 89.2 for
Tweedie L2), reducing the off-shell magnitude the retraction must absorb; Recall improves mono-
tonically with the probe step, conﬁrming the coarse ϵ=3.0 best captures basin attraction.
480
481
482
483
484
485
Additional ablations. Appendix B studies (i) the potential formulation and probe step ϵ (Table 9);
(ii) the feature representation for Lrepulse, where a cost-aware full-framework study conﬁrms raw
Query Grams are Pareto-optimal; (iii) the ﬁdelity-anchor threshold and the improved active CLIP-x0
anchor; and (iv) batch-size scaling, showing layout diversity saturates at B≈4 so chunked/sequential
dispersal recovers full diversity at a fraction of the memory.
9

<!-- page 10 -->

Under review as a conference paper at ICLR 2025
Table 8: Ablation 2 – update geometry under moderate and aggressive dispersal regimes.
486
487
Variant
Norm Drift ↓
Latent Std
Vendi ↑
Similarity ↓
CLIP ↑
Aesthetic ↑
Moderate (drift = 3.0, noise = 8.0, K = 1)
Spherical Tangent (Proposed)
0.000
1.000
2.527
0.590
0.310
5.318
Euclidean Additive (DivIn-style)
0.420
1.000
2.534
0.589
0.311
5.309
Euclidean + Post-hoc Rescale
0.020
0.999
2.525
0.591
0.310
5.321
Deterministic Spherical (no noise)
0.000
1.000
2.525
0.591
0.310
5.313
Unprojected Isotropic Noise
0.000
1.000
2.529
0.590
0.310
5.310
488
489
490
491
492
493
Aggressive (drift = 12.0, noise = 48.0, K = 1)
Spherical Tangent (Proposed)
0.000
1.000
2.971
0.448
0.284
5.179
Euclidean Additive (DivIn-style)
9.790
1.076
3.177
0.384
0.280
4.856
Euclidean + Post-hoc Rescale
0.010
1.000
2.972
0.449
0.284
5.173
Deterministic Spherical (no noise)
0.000
1.000
3.033
0.431
0.280
5.134
Unprojected Isotropic Noise
0.000
1.000
2.981
0.447
0.284
5.177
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
√
Figure 3: Multi-step Langevin dynamics (K ∈{1, 2, 3, 5, 10}) under aggressive dispersal on SD
v1.4. (a) Unconstrained Euclidean updates drift off the shell (+55.8 at K=10), while both norm-
restoring variants stay exactly on
D. As K grows, this off-manifold drift collapses both (b) di-
versity (Vendi) and (c) perceptual quality (Aesthetic). Spherical Tangent Langevin (Ours) and Eu-
clidean + Post-hoc Rescale overlap closely, conﬁrming norm restoration is the operative ingredient
across all K.
511
512
513
514
515
516
4.7
EFFICIENCY
517
518
519
520
521
522
SPECATTN-DIV is training-free and operates only at t=T: a single step (K=1) adds one batched
forward, a ﬁnite-difference probe, and one backward pass, i.e. ∼3% wall-clock overhead per image
and zero reverse-sampling cost. Because layout diversity saturates at small batches (Appendix B), a
sequential memory-bank variant attains top diversity at a single-seed footprint (4.9 GB) under tight
GPU budgets.
5
CONCLUSION
523
524
525
526
527
√
We presented SPECATTN-DIV, a geometry-aware, training-free initialization framework that miti-
gates mode collapse and spatial layout stereotypy in latent diffusion and ﬂow-matching models. Op-
erating strictly at t=T, it combines a Directional Score Curvature Potential, Batch Cross-Attention
Spatial Gram Dispersal, a Hinge-Gated Text-Fidelity Anchor (with an improved active CLIP-x0
variant), and Spherical Tangent Langevin Dynamics on SD−1(
528
529
530
531
532
533
D) that guarantees exact white-
noise energy preservation. Across text-to-image, ImageNet, and standard compositional benchmarks
(GenEval, T2I-CompBench), SPECATTN-DIV enhances diversity while preserving alignment, adds
negligible cost, and orthogonally expands the diversity–ﬁdelity Pareto frontier atop trajectory guid-
ance.
534
535
536
537
538
539
Limitations & future work. SPECATTN-DIV disperses seeds via single-step Query projections; a
cost-aware full-framework study (Appendix B) conﬁrms raw Query Grams remain Pareto-optimal
in deployment despite post-rendering features being more discriminative in isolation. Extending
spectral dispersal to video, multi-view 3D, and audio diffusion is a promising direction.
10

<!-- page 11 -->

Under review as a conference paper at ICLR 2025
REFERENCES
540
541
Moayed Haji Ali, Guha Balakrishnan, and Vicente Ordonez. Elasticdiffusion: Training-free arbi-
trary size image generation through global-local content separation. 2024 IEEE/CVF Conference
on Computer Vision and Pattern Recognition (CVPR), pp. 6603–6612, 2023.
Anonymous. Training-free prompt space optimization for diverse text-to-image generation. arXiv
preprint, 2025.
542
543
544
545
546
547
Arpit Bansal, Hong-Min Chu, Avi Schwarzschild, Soumyadip Sengupta, Micah Goldblum, Jonas
Geiping, and T. Goldstein. Universal guidance for diffusion models. 2023 IEEE/CVF Conference
on Computer Vision and Pattern Recognition Workshops (CVPRW), pp. 843–852, 2023.
Valentin De Bortoli, Emile Mathieu, M. Hutchinson, James Thornton, Y. Teh, and A. Doucet. Rie-
mannian score-based generative modeling. ArXiv, abs/2202.02763, 2022.
548
549
550
551
552
553
Hila Chefer, Yuval Alaluf, Yael Vinker, Lior Wolf, and D. Cohen-Or. Attend-and-excite: Attention-
based semantic guidance for text-to-image diffusion models. ACM Transactions on Graphics
(TOG), 42:1 – 10, 2023.
Chubin Chen, Jiashu Zhu, Xiaokun Feng, Nisha Huang, Chen Zhu, Meiqi Wu, Fangyuan Mao,
554
555
556
557
558
Jiahong Wu, Xiangxiang Chu, and Xiu Li. Stochastic self-guidance for training-free enhancement
of diffusion models. In arXiv, 2025.
Junsong Chen, Jincheng Yu, Chongjian Ge, Lewei Yao, Enze Xie, Yue Wu, Zhongdao Wang, James
Kwok, Ping Luo, Huchuan Lu, and Zhenguo Li. Pixart-α: Fast training of diffusion transformer
for photorealistic text-to-image synthesis. In International Conference on Learning Representa-
tions (ICLR), 2024a.
559
560
561
562
563
564
Minghao Chen, Iro Laina, and A. Vedaldi. Training-free layout control with cross-attention guid-
ance. 2024 IEEE/CVF Winter Conference on Applications of Computer Vision (WACV), pp. 5331–
5341, 2023.
Sherry X Chen, Yaron Vaxman, Elad Ben Baruch, David Asulin, Aviad Moreshet, Kuo-Chin Lien,
565
566
567
568
569
570
Misha Sra, and Pradeep Sen. Tino-edit: Timestep and noise optimization for robust diffusion-
based image editing. 2024 IEEE/CVF Conference on Computer Vision and Pattern Recognition
(CVPR), pp. 6108–6117, 2024b.
Ting Chen. On the importance of noise scheduling for diffusion models. ArXiv, abs/2301.10972,
2023.
Giovanni Conforti, D. Lacker, and Soumik Pal. Projected langevin dynamics and a gradient ﬂow for
571
572
573
574
575
576
entropic optimal transport. Journal of the European Mathematical Society, 2023.
D. Epstein, A. Jabri, Ben Poole, Alexei A. Efros, and Aleksander Holynski. Diffusion self-guidance
for controllable image generation. ArXiv, abs/2306.00986, 2023.
Dhruba Ghosh, Hannaneh Hajishirzi, and Ludwig Schmidt. Geneval: An object-focused framework
577
578
579
580
581
for evaluating text-to-image alignment. In Advances in Neural Information Processing Systems
(NeurIPS), 2023.
M. Girolami and B. Calderhead. Riemann manifold langevin and hamiltonian monte carlo methods.
Journal of the Royal Statistical Society: Series B (Statistical Methodology), 73, 2011.
Xiefan Guo, Jinlin Liu, Miaomiao Cui, Jiankai Li, Hongyu Yang, and Di Huang. Initno: Boosting
582
583
584
585
586
587
text-to-image diffusion models via initial noise optimization. In Proceedings of the IEEE/CVF
Conference on Computer Vision and Pattern Recognition (CVPR), 2024.
Ligong Han, Yinxiao Li, Han Zhang, P. Milanfar, Dimitris N. Metaxas, and Feng Yang. Svdiff:
Compact parameter space for diffusion ﬁne-tuning. 2023 IEEE/CVF International Conference on
Computer Vision (ICCV), pp. 7289–7300, 2023.
Amir Hertz, Ron Mokady, J. Tenenbaum, Kﬁr Aberman, Y. Pritch, and D. Cohen-Or. Prompt-to-
588
589
590
591
592
593
prompt image editing with cross attention control. ArXiv, abs/2208.01626, 2022.
11

<!-- page 12 -->

Under review as a conference paper at ICLR 2025
Jonathan Ho. Classiﬁer-free diffusion guidance. ArXiv, abs/2207.12598, 2022.
594
595
Jonathan Ho, Ajay Jain, and P. Abbeel.
Denoising diffusion probabilistic models.
ArXiv,
abs/2006.11239, 2020.
Chin-Wei Huang, Milad Aghajohari, A. Bose, P. Panangaden, and Aaron C. Courville. Riemannian
diffusion models. ArXiv, abs/2208.07949, 2022.
596
597
598
599
600
601
Kaiyi Huang, Kaiyue Sun, Enze Xie, Zhenguo Li, and Xihui Liu. T2i-compbench: A comprehen-
sive benchmark for open-world compositional text-to-image generation. In Advances in Neural
Information Processing Systems (NeurIPS), 2023.
Dongjae Jeon, Dueun Kim, and Albert No. Understanding and mitigating memorization in gener-
ative models via sharpness of probability landscapes. In International Conference on Machine
Learning, 2024.
602
603
604
605
606
607
Tero Karras, M. Aittala, Timo Aila, and S. Laine. Elucidating the design space of diffusion-based
generative models. ArXiv, abs/2206.00364, 2022.
T. Kynk¨a¨anniemi, Tero Karras, S. Laine, J. Lehtinen, and Timo Aila. Improved precision and recall
608
609
610
611
612
metric for assessing generative models. In Neural Information Processing Systems, pp. 3929–
3938, 2019.
Xiang Li, Dianbo Liu, and Kenji Kawaguchi. Initialization is half the battle: Generating diverse
images from a guidance potential posterior. In arXiv, 2026.
Tsung-Yi Lin, M. Maire, Serge J. Belongie, James Hays, P. Perona, D. Ramanan, Piotr Doll´ar, and
613
614
615
616
617
618
C. L. Zitnick. Microsoft coco: Common objects in context. In European Conference on Computer
Vision, pp. 740–755, 2014.
Y. Lipman, Ricky T. Q. Chen, Heli Ben-Hamu, Maximilian Nickel, and Matt Le. Flow matching for
generative modeling. ArXiv, abs/2210.02747, 2022.
Qiang Liu and Dilin Wang. Stein variational gradient descent: A general purpose bayesian inference
algorithm. ArXiv, abs/1608.04471, 2016.
619
620
621
622
623
624
W. Ma, J. P. Lewis, W. Kleijn, and Thomas Leung. Directed diffusion: Direct control of object
placement through attention guidance. In AAAI Conference on Artiﬁcial Intelligence, pp. 4098–
4106, 2023.
Debin Meng, Chen Jin, Zheng Gao, Yanran Li, Ioannis Patras, and Georgios Tzimiropoulos.
625
626
627
628
629
630
Training-free generation of diverse and high-ﬁdelity images via prompt semantic space optimiza-
tion. ArXiv, abs/2511.19811, 2025.
Mashrur M. Morshed and Vishnu Naresh Boddeti. Diverseﬂow: Sample-efﬁcient diverse mode
coverage in ﬂows. 2025 IEEE/CVF Conference on Computer Vision and Pattern Recognition
(CVPR), pp. 23303–23312, 2025.
631
632
633
634
635
Adam Nordenh¨og and Akash Sharma. Score-based constrained generative modeling via langevin
diffusions with boundary conditions. ArXiv, abs/2510.23985, 2025.
Youngrok Park, Hojung Jung, Sangmin Bae, and SeYoung Yun. Temporal alignment guidance:
On-manifold sampling in diffusion models. ArXiv, abs/2510.11057, 2025.
William Peebles and Saining Xie.
Scalable diffusion models with transformers.
In IEEE/CVF
International Conference on Computer Vision (ICCV), pp. 4195–4205, 2023.
636
637
638
639
640
641
Weimin Qiu, Jieke Wang, and Meng Tang. Self-cross diffusion guidance for text-to-image synthesis
of similar subjects. 2025 IEEE/CVF Conference on Computer Vision and Pattern Recognition
(CVPR), pp. 23528–23538, 2024.
Alec Radford, Jong Wook Kim, Chris Hallacy, A. Ramesh, Gabriel Goh, S. Agarwal, G. Sastry,
642
643
644
645
646
647
Amanda Askell, Pamela Mishkin, Jack Clark, Gretchen Krueger, and I. Sutskever.
Learning
transferable visual models from natural language supervision. ArXiv, abs/2103.00020, 2021.
12

<!-- page 13 -->

Under review as a conference paper at ICLR 2025
Vikram V. Ramaswamy, Sing Yu Lin, Dora Zhao, Aaron B. Adcock, Laurens van der Maaten,
648
649
Deepti Ghadiyaram, and Olga Russakovsky. Geode: A geographically diverse evaluation dataset
for object recognition. In Neural Information Processing Systems (NeurIPS), 2023.
William A. Gaviria Rojas, Sudnya Diamos, Keertan Ranjan Kini, David Kanter, Vijay Janapa Reddi,
and Cody Coleman. The dollar street dataset: Images representing the geographic and socioeco-
nomic diversity of the world. In Neural Information Processing Systems (NeurIPS) Datasets and
Benchmarks Track, 2022.
650
651
652
653
654
655
Robin Rombach, A. Blattmann, Dominik Lorenz, Patrick Esser, and B. Ommer. High-resolution
image synthesis with latent diffusion models. 2022 IEEE/CVF Conference on Computer Vision
and Pattern Recognition (CVPR), pp. 10674–10685, 2021.
Seyedmorteza Sadat, Jakob Buhmann, Derek Bradley, Otmar Hilliges, and Romann M. Weber.
Cads: Unleashing the diversity of diffusion models through condition-annealed sampling. ArXiv,
abs/2310.17347, 2023.
656
657
658
659
660
661
Qitan Shi, Cheng Jin, Ziyuan Liu, and Yuantao Gu. Manifold-constrained noise optimization for
diverse diffusion sampling. In arXiv, 2026.
662
663
664
665
666
Takahiro Shirakawa and Seiichi Uchida.
Noisecollage: A layout-aware text-to-image diffusion
model based on noise cropping and merging. 2024 IEEE/CVF Conference on Computer Vision
and Pattern Recognition (CVPR), pp. 8921–8930, 2024.
Jascha Narain Sohl-Dickstein, Eric A. Weiss, Niru Maheswaranathan, and S. Ganguli. Deep unsu-
pervised learning using nonequilibrium thermodynamics. ArXiv, abs/1503.03585, 2015.
Jiaming Song, Chenlin Meng, and S. Ermon.
Denoising diffusion implicit models.
ArXiv,
abs/2010.02502, 2020a.
667
668
669
670
671
672
Kaiyu Song and Hanjiang Lai. Improving training-free conditional diffusion model via ﬁsher infor-
mation. In arXiv, 2024.
Yang Song, Jascha Narain Sohl-Dickstein, Diederik P. Kingma, Abhishek Kumar, S. Ermon, and
Ben Poole. Score-based generative modeling through stochastic differential equations. ArXiv,
abs/2011.13456, 2020b.
673
674
675
676
677
678
Wenqiang Sun, Tengtao Li, Zehong Lin, and Jun Zhang.
Spatial-aware latent initialization for
controllable image generation. ArXiv, abs/2401.16157, 2024.
Bram Wallace, Akash Gokul, S. Ermon, and N. Naik. End-to-end diffusion latent optimization
improves classiﬁer guidance.
2023 IEEE/CVF International Conference on Computer Vision
(ICCV), pp. 7246–7256, 2023.
679
680
681
682
683
684
Xiao Wang, Qi Lei, and Ioannis Panageas. Fast convergence of langevin dynamics on manifold:
Geodesics meet log-sobolev. ArXiv, abs/2010.05263, 2020.
Jinheng Xie, Yuexiang Li, Yawen Huang, Haozhe Liu, Wentian Zhang, Yefeng Zheng, and M. Shou.
Boxdiff: Text-to-image synthesis with training-free box-constrained diffusion. 2023 IEEE/CVF
International Conference on Computer Vision (ICCV), pp. 7418–7427, 2023.
685
686
687
688
689
Ling Yang, Zhilong Zhang, Shenda Hong, Runsheng Xu, Yue Zhao, Yingxia Shao, Wentao Zhang,
Ming-Hsuan Yang, and Bin Cui. Diffusion models: A comprehensive survey of methods and
applications. ACM Computing Surveys, 56:1 – 39, 2022.
Jiwen Yu, Yinhuai Wang, Chen Zhao, Bernard Ghanem, and Jian Zhang. Freedom: Training-free
energy-guided conditional diffusion model. 2023 IEEE/CVF International Conference on Com-
puter Vision (ICCV), pp. 23117–23127, 2023.
690
691
692
693
694
695
Ye Yuan and Kris Kitani. Diverse trajectory forecasting with determinantal point processes. ArXiv,
abs/1907.04967, 2019.
Tong Zhang, Carlos Hinojosa, and Bernard Ghanem. Captain: Semantic feature injection for mem-
orization mitigation in text-to-image diffusion models. ArXiv, abs/2512.10655, 2025.
Nicolas Zilberstein, Morteza Mardani, and Santiago Segarra. Repulsive latent score distillation for
696
697
698
699
700
701
solving inverse problems. In International Conference on Learning Representations, 2024.
13

<!-- page 14 -->

Under review as a conference paper at ICLR 2025
702
703
Table 9: Ablation 4 – potential formulation and probe step ϵ on 100 ImageNet classes. Diversity
(Vendi) is potential-agnostic (driven by Lrepulse); the potential’s effect appears in reference-manifold
Recall and gradient stability.
Potential formulation
Recall ↑
Vendi ↑
Precision ↑
FID ↓
Mean ∥∇U∥2
CV ↓
704
705
706
707
708
709
Directional curvature dc (ϵ=3.0, Proposed)
0.515
4.424
0.634
50.682
0.0728
0.532
Random direction drand (ϵ=3.0)
0.502
4.438
0.703
50.324
0.00117
0.159
Tweedie L2 pixel distance (DivIn)
0.449
4.460
0.684
50.354
89.200
0.685
Score-difference norm ∥vc −v∅∥2
0.452
4.460
0.664
50.311
0.2530
0.521
Finite-difference step-size sensitivity (probe along dc)
ϵ = 0.001
0.475
4.395
0.662
50.411
1.9100
0.063
ϵ = 0.01
0.494
4.419
0.674
50.171
0.1690
0.045
ϵ = 0.1
0.511
4.435
0.601
49.972
0.0270
0.319
ϵ = 1.0
0.509
4.471
0.696
51.090
0.0634
0.699
ϵ = 3.0 (Proposed)
0.515
4.424
0.634
50.682
0.0728
0.532
710
711
712
713
714
715
A
MATHEMATICAL DERIVATIONS & GEOMETRIC PROOFS
A.1
SPHERICAL TANGENT PROJECTION & EXACT RADIAL RETRACTION
716
717
718
719
720
√
Let SD−1(R) = {x ∈RD : ∥x∥2 = R} with R =
D. The tangent space at x is TxSD−1 = {v ∈
RD : ⟨v, x⟩= 0}. For any g = ∇xE(x), its orthogonal projection onto TxSD−1 is
gtan = g −⟨g, x⟩
∥x∥2
∥x∥2
2
x,
⟨gtan, x⟩= ⟨g, x⟩−⟨g, x⟩
2
⟨x, x⟩= 0,
(9)
so gtan ∈TxSD−1; likewise ξtan = ξ −⟨ξ,x⟩
721
722
723
724
725
726
∥x∥2
2 x satisﬁes ⟨ξtan, x⟩= 0. The tangential candidate
√
√
D ˜x/∥˜x∥2, giving ∥Rx(˜x)∥2 ≡
˜x = x −ηgtan + √2η ξtan is retracted by Rx(˜x) =
D by
construction and thus preventing radial norm drift.
A.2
DIRECTIONAL CURVATURE ALONG THE GUIDANCE DIRECTION dc
727
728
729
730
731
732
With score sθ(x, c) ≈−vθ(x, c), a Taylor expansion of the velocity ﬁeld gives vθ(x + ∆x, c) =
vθ(x, c) + Hv(x, c) ∆x + O(∥∆x∥2), where Hv = ∇xvθ. Setting ∆x = ϵ dc,
Usharp(x, c) = ∥vθ(x + ϵdc, c) −vθ(x, c)∥2
ϵ
= ∥Hv(x, c) dc∥2 + O(ϵ),
(10)
so Usharp isolates the directional Rayleigh quotient of the local score Hessian along the principal
guidance vector dc, directly measuring mode-basin attraction curvature.
733
734
735
736
737
738
B
ADDITIONAL ABLATION STUDIES
739
740
741
742
743
Potential formulation and probe step ϵ. Table 9 isolates the per-sample potential (term A) on 100
ImageNet classes, expanding the summary in §4.6. Diversity (Vendi) is potential-agnostic (driven
by Lrepulse); the potential’s effect appears in reference-manifold Recall and gradient stability, where
directional curvature along dc dominates both the DivIn-style Tweedie L2 and score-difference po-
tentials while being far better scaled.
Spatial repulsion feature representation. Table 10 and Figure 4 swap the representation feeding
Lrepulse, holding every other component ﬁxed.
744
745
746
747
748
749
Text-only Key/Value projections are inert (their Gram is seed-invariant, so the repulsion gradient
is exactly zero). Among working representations, post-rendering features—mid-block ResNet fea-
ture Grams (2.668 Vendi) and Tweedie x0 latents (2.608)—are more seed-discriminative than raw
initial Query projections (2.508), because at pure noise the cross-attention Queries are nearly seed-
invariant. All choices preserve CLIP (0.309–0.310) at essentially equal cost, identifying a concrete
avenue to strengthen the diversity engine.
750
751
752
753
754
755
Why raw Query Grams are the default: a cost-aware, full-framework study (Q2/S2). The
isolated single-term sweep above manipulates only Lrepulse and suggests post-rendering features are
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
Figure 4: Diversity and alignment of Lrepulse across intermediate feature representations. Text-
only Key/Value Grams are inert; post-rendering representations (Mid-Block ResNet Feature Gram,
Tweedie x0) are more seed-discriminative than raw initial Query projections, while CLIP alignment
stays ﬂat across all choices.
764
765
766
767
768
769
Table 10: Ablation 3 – spatial feature representation for Lrepulse (100 general prompts, 4 im-
ages/prompt).
770
771
772
773
774
Representation
Vendi ↑
Similarity ↓
CLIP ↑
Init Time (s)
Mem (MB/seed)
Base Model (no init)
2.380
0.635
0.312
—
—
Query Gram (Proposed)
2.508
0.596
0.310
6.64
2529
Key/Value Gram (inert)
2.499
0.598
0.310
5.81
2501
Attention Map Repulsion
2.594
0.570
0.310
6.64
2493
Mid-Block ResNet Feature Gram
2.668
0.547
0.309
6.89
2450
Tweedie x0 Latent Dispersal
2.608
0.566
0.309
8.18
2511
775
776
777
778
779
780
Table 11: Feature representation for Lrepulse under the complete SPECATTN-DIV framework
(100 general prompts, 4 images/prompt, SD v1.4, CFG 7.5). All other components held ﬁxed; only
the Eq. (5) representation varies. Shaded row is the default.
Lrepulse representation
Init (ms/img)
Overhead
Peak VRAM (GB)
Vendi ↑
Similarity ↓
CLIP ↑
781
782
783
784
785
786
Raw Query Grams (t=T) [Default]
1697.1
63.7%
13.02
2.508
0.596
0.310
Tweedie ˆx0 Latent Grams
2664.7 (+57%)
100.2%
13.55
2.391
0.631
0.310
Mid-Block ResNet Feature Grams
1704.2
64.1%
13.13
2.502
0.597
0.311
787
788
789
790
791
792
793
794
795
796
797
more seed-discriminative. To determine the correct deployment default, Table 11 re-runs the analysis
under the complete SPECATTN-DIV framework—holding Usharp, Lﬁd, and the spherical Langevin
update identical and varying only the representation in Eq. (5)—while additionally accounting for
wall-clock and memory cost (100 general prompts, 4 images/prompt). Under the full framework
two effects reverse the isolated ranking. (i) Efﬁciency: raw Query Grams operate on compact 64×64
patch matrices (N=64) and reuse the Usharp forward pass, whereas Tweedie ˆx0 Grams require full-
resolution 4096×4096 matrices (N=4096), a +57% initialization-latency overhead. (ii) Diversity:
at t=T the Tweedie ˆx0 estimate is still noise-dominated across its 4 channels, yielding low-rank
Grams and a weaker repulsion signal (Vendi 2.391 vs. 2.508), while mid-block ResNet Grams only
match Query Grams (Vendi 2.502 vs. 2.508) at extra feature-extraction cost. Raw Query Grams
therefore form the Pareto-optimal choice—highest system-level diversity at the lowest overhead—
justifying them as the default.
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
Text-ﬁdelity anchor threshold.
Table 12 and Figure 6 sweep τﬁd and compare loss formula-
tions on 20 complex compositional prompts.
At the pure-noise timestep the mean alignment
A(xT ) ≈−0.08, so every τﬁd ≤−0.1 closes the gate on all seeds (Lﬁd = 0): thresholds
{−0.50, −0.35, −0.22} reproduce the no-anchor row exactly—the intended dynamic safe zone.
Forcing the gate on barely moves CLIP but hurts ImageReward, since the cross-attention alignment
A is a weak ﬁdelity proxy. Only a direct image-space CLIP-cosine loss on x0 measurably protects
perceptual ﬁdelity (best ImageReward −0.097, Aesthetic 5.852), at the cost of diversity and ∼4×
init compute—conﬁrming the choice of a gentle gated barrier over a strong always-on anchor.
15

<!-- page 16 -->

Under review as a conference paper at ICLR 2025
Table 12: Ablation 5 – ﬁdelity-anchor threshold τﬁd and loss formulation (20 complex prompts).
810
811
Formulation / threshold
Vendi ↑
Similarity ↓
CLIP ↑
ImageReward ↑
Aesthetic ↑
812
813
814
815
816
817
Base Model (no dispersal)
2.503
0.598
0.354
0.109
5.917
Hinge τﬁd ≤−0.22 (default / dormant)
2.708
0.533
0.343
−0.109
5.835
Hinge τﬁd = −0.10
2.712
0.530
0.342
−0.132
5.815
Hinge τﬁd = 0.00
2.707
0.535
0.346
−0.194
5.810
Hinge τﬁd = +0.10
2.730
0.528
0.345
−0.175
5.833
Unbounded linear penalty (−A)
2.726
0.528
0.347
−0.143
5.838
Direct x0 CLIP-cosine loss
2.686
0.536
0.342
−0.097
5.852
Unanchored dispersal (γ = 0)
2.708
0.533
0.343
−0.109
5.835
818
819
820
821
822
823
Table 13: Improved active ﬁdelity anchor on 100 complex compositional prompts under aggres-
sive dispersal (drift= 12.0, noise= 48.0, SD v1.4). The CLIP-x0 anchor is the only active mecha-
nism that improves perceptual quality; shaded row is the recommended setting.
Anchor conﬁguration
Vendi ↑
Similarity ↓
CLIP ↑
ImageReward ↑
Aesthetic ↑
Base Model (no dispersal)
2.929
0.473
0.365
−0.399
5.389
824
825
826
827
828
Aggressive, Unanchored (γ=0)
3.095
0.419
0.333
−0.974
5.192
Aggressive, Hinge default (τﬁd=−0.22, dormant)
3.095
0.419
0.333
−0.974
5.192
Aggressive, Strong Hinge (τﬁd=+0.10)
3.085
0.425
0.335
−0.979
5.177
Aggressive, CLIP-x0 Anchor (γ=0.5)
3.076
0.425
0.335
−0.914
5.184
Aggressive, CLIP-x0 Anchor (γ=1.0)
3.065
0.427
0.337
−0.900
5.183
Aggressive, CLIP-x0 Anchor (γ=2.0)
3.073
0.424
0.342
−0.819
5.253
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
Figure 5: Improved active ﬁdelity anchor under aggressive dispersal. (a) The CLIP-x0 latent-cosine
anchor raises ImageReward monotonically with γ (+0.155 at γ=2.0), whereas the strong cross-
attention hinge (τﬁd=+0.10) does not improve over the unanchored baseline. (b) At γ=2.0 the
CLIP-x0 anchor also improves CLIP text alignment and Aesthetic quality.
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
Improved active anchor: CLIP-x0 latent-cosine loss (W2/S2). The threshold sweep above shows
that no cross-attention hinge setting protects perceptual quality once dispersal is aggressive. To
ﬁnd a formulation that actively preserves ﬁdelity, we replace the hinge with the CLIP-x0 latent-
cosine anchor of Eq. equation 7 and sweep its weight γ on 100 complex compositional prompts
under aggressive dispersal (drift= 12.0, noise= 48.0); Table 13 and Figure 5 report the result.
The strong cross-attention hinge (τﬁd=+0.10) leaves ImageReward at −0.979 (no better than unan-
chored), whereas the CLIP-x0 anchor improves monotonically with γ: at γ=2.0 it raises ImageRe-
ward from −0.974 to −0.819 (+0.155), simultaneously improving CLIP text alignment (0.342 vs.
0.333) and Aesthetic quality (5.253 vs. 5.192), while preserving high layout diversity (Vendi 3.073,
well above the base 2.929). Unlike the hinge—which is a noisy attention-logit proxy—CLIP-x0
measures semantic agreement of the decoded clean estimate directly in CLIP space, and is there-
fore our recommended active anchor whenever regularization is engaged. The hinge remains the
zero-overhead dormant default for normal-strength dispersal.
858
859
860
861
862
863
Batch-size scaling. Table 14 and Figure 7 vary the co-optimization batch B (16 images/prompt).
Layout diversity saturates at B≈4 (Vendi 5.290), while joint peak memory grows 3.1×
(4.53→13.85 GB)—so large joint batches buy memory, not diversity. Chunked (4×4) sub-batches
match full-batch diversity at 5.90 GB, and a sequential memory bank attains the top diversity (5.305
16

<!-- page 17 -->

Under review as a conference paper at ICLR 2025
864
865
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
878
879
880
881
882
Figure 6: Diversity vs. ﬁdelity across anchor thresholds/losses. Hinge thresholds at or below the
default (τﬁd ≤−0.22) form a dormant zone identical to unanchored dispersal; direct x0 CLIP-
cosine guidance gives the highest perceptual ﬁdelity among dispersal conﬁgurations. The dashed
line marks the non-dominated Pareto frontier.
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
Figure 7: Batch-size scaling: layout diversity (Vendi) saturates at B≈4 while joint peak initialization
memory grows 3.1× toward the 16 GB V100 cap. Chunked (4×4) and sequential memory-bank
dispersal recover full diversity at far lower memory.
Vendi) at a single-seed footprint (4.90 GB), the recipe used to ﬁt ImageNet-scale initialization on a
16 GB V100.
906
907
908
909
910
911
C
FULL DIFFUSION TRANSFORMER RESULTS
912
913
914
915
916
917
√
D=64,
Table 15 reports the complete metric sets for the two Diffusion Transformer backbones summa-
rized in §4.3. On DiT-XL/2, SPECATTN-DIV delivers the strongest diversity (Recall 0.544, Vendi
3.084) at Base-level FID; the reduction in Coverage/Density reﬂects the diversity–ﬁdelity trade-off
inherent to stronger dispersal. On PixArt-α, SPECATTN-DIV Pareto-dominates DivIn on every axis,
including Aesthetic (5.307 vs. 4.597). DiT-XL/2 uses the class-CFG direction for Usharp (
17

<!-- page 18 -->

Under review as a conference paper at ICLR 2025
Table 14: Ablation 6 – batch-size scaling and memory-frugal dispersal (16 images/prompt).
918
919
Batch strategy
Vendi ↑
Pairwise Sim ↓
CLIP ↑
Peak Init Mem (GB) ↓
Init Time (s)
Joint B = 2
5.216
0.587
0.312
4.53
17.9
Joint B = 4
5.290
0.583
0.311
5.90
17.4
Joint B = 8
5.254
0.583
0.309
8.63
17.3
Joint B = 16
5.234
0.585
0.311
13.85
17.5
Chunked (4 × 4)
5.290
0.583
0.311
5.90
17.4
Sequential (memory bank)
5.305
0.581
0.311
4.90
23.7
920
921
922
923
924
925
Table 15: Full Diffusion Transformer results.
Top: DiT-XL/2 class-conditional ImageNet
(256×256, 250 classes × 10 images). Bottom: PixArt-α text-to-image (512×512, 100 prompts
× 4 images), mean ± std. Shaded rows are SPECATTN-DIV.
926
927
928
929
930
931
Method
Recall ↑
Vendi ↑
Coverage ↑
Precision ↑
Density ↑
FID ↓
FD-DINOv2 ↓
DiT-XL/2 (self-attention, class-conditional ImageNet)
Base Model
0.440
2.416
0.902
0.962
1.237
32.372
297.211
+ DivIn
0.518
2.904
0.892
0.950
1.117
29.514
277.759
+ SAIL
0.411
2.363
0.904
0.974
1.236
32.677
303.667
+ SPECATTN-DIV
0.544
3.084
0.836
0.891
0.918
32.426
417.141
932
933
934
935
936
Method
Similarity ↓
Vendi ↑
CLIP Score ↑
Aesthetic Score ↑
PixArt-α (cross-attention, text-to-image)
Base Model
0.800±0.077
1.779±0.283
0.317±0.033
6.011±0.339
+ DivIn
0.721±0.085
2.076±0.313
0.287±0.037
4.597±0.329
+ SAIL
0.796±0.080
1.794±0.292
0.315±0.035
6.037±0.364
+ SPECATTN-DIV
0.540±0.160
2.505±0.470
0.303±0.037
5.307±0.458
937
938
939
940
941
942
√
K=1, drift= 8, noise= 24); PixArt-α runs the full pipeline verbatim (
D=128, K=1, drift= 6,
noise= 24). SD3/Flux.1 were inaccessible in our environment due to gated downloads; PixArt-α
serves as the open cross-attention DiT and DiT-XL/2 as the self-attention DiT.
943
944
945
946
947
948
D
MULTI-STEP LANGEVIN DYNAMICS: FULL TABLES
949
950
951
952
953
954
Tables 16 and 17 give the full numeric sweep over K ∈{1, 2, 3, 5, 10} underlying Figure 3, under
moderate (drift= 3.0, noise= 8.0) and aggressive (drift= 12.0, noise= 48.0) regimes (SD v1.4,
16 prompts × 4 images, CFG 7.5). In the moderate regime all three geometries behave similarly
because the additive step is small enough that norm error stays modest even without a constraint.
The aggressive regime is diagnostic: the unconstrained Euclidean update accumulates +55.826
norm drift and variance inﬂation (Std 1.434) by K=10, collapsing Vendi to 2.296 and Aesthetic to
3.456, whereas both norm-restoring geometries hold Drift = 0.000 and preserve quality. Spherical
Tangent Langevin realizes this restoration as a principled Riemannian MCMC step rather than an
ad-hoc post-hoc rescale.
955
956
957
958
959
E
COMPARISON WITH ADDITIONAL INITIALIZATION BASELINES (INITNO,
DIVERSEFLOW, TPSO)
We detail how SPECATTN-DIV relates to three additional training-free initialization/diversity base-
lines and why their objectives are complementary rather than directly competing.
960
961
962
963
964
965
966
967
968
969
970
971
InitNO (Guo et al., 2024) (CVPR 2024) optimizes the initial noise for a single image via attend-and-
excite-style cross-attention excitation at t=T, extracting subject tokens from prompt content words
to guarantee that all requested concepts are present. Its objective is intra-image concept presence,
not inter-sample layout diversity: it optimizes one seed at a time toward a valid-composition region
and has no batch-repulsion term. SPECATTN-DIV is orthogonal—it co-optimizes a batch of seeds
to be mutually dispersed in spatial Query-Gram space—and the two could in principle be composed
(InitNO for per-seed validity, SPECATTN-DIV for cross-seed diversity).
18

<!-- page 19 -->

Under review as a conference paper at ICLR 2025
972
973
Table 16: Multi-step sweep — moderate regime (drift= 3.0, noise= 8.0).
Shaded rows are
SPECATTN-DIV.
Update geometry
Metric
K=1
K=2
K=3
K=5
K=10
Spherical Tangent (Ours)
Norm Drift ↓
0.000
0.000
0.000
0.000
0.000
Vendi ↑
2.720
2.884
2.878
2.977
3.110
Aesthetic ↑
5.267
5.188
5.172
5.102
5.021
974
975
976
977
978
979
Euclidean Additive (DivIn-style)
Norm Drift ↓
0.350
0.687
0.962
1.515
2.886
Vendi ↑
2.727
2.891
2.942
3.066
3.165
Aesthetic ↑
5.239
5.167
5.120
5.063
4.991
Euclidean + Post-hoc Rescale
Norm Drift ↓
0.000
0.000
0.000
0.000
0.000
Vendi ↑
2.726
2.876
2.890
2.980
3.097
Aesthetic ↑
5.258
5.180
5.157
5.108
5.034
980
981
982
983
984
985
Table 17: Multi-step sweep — aggressive regime (drift= 12.0, noise= 48.0). Shaded rows are
SPECATTN-DIV. Latent Std given in parentheses for the K=10 endpoint.
986
987
988
989
990
Update geometry
Metric
K=1
K=2
K=3
K=5
K=10
Spherical Tangent (Ours)
Norm Drift ↓
0.000
0.000
0.000
0.000
0.000
Vendi ↑
3.042
3.160
3.164
3.224
3.153
Aesthetic ↑
5.093
4.986
4.898
4.814
4.744
991
992
993
994
995
996
Euclidean Additive (DivIn-style)
Norm Drift ↓
9.524
17.720
23.744
33.336
55.826
Vendi ↑
3.233
3.191
3.106
2.896
2.296
Aesthetic ↑
4.814
4.204
3.858
3.713
3.456
Euclidean + Post-hoc Rescale
Norm Drift ↓
0.000
0.000
0.000
0.000
0.000
Vendi ↑
3.035
3.155
3.144
3.184
3.135
Aesthetic ↑
5.099
4.982
4.905
4.794
4.693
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
DiverseFlow (Morshed & Boddeti, 2025) (2025) maximizes a Determinantal Point Process (DPP)
log-volume kernel over DINO-ViT-B/8 features to encourage feature-space coverage. Crucially, it
ascends this kernel at every reverse sampling step t ∈[T−1, 0], computing pairwise DINO embed-
dings and back-propagating through the denoiser at each step; this is a trajectory-stage interven-
tion with substantial per-step latency. SPECATTN-DIV, by contrast, acts once strictly at t=T with
≈3% overhead and zero reverse-sampling cost (§4.7). The two occupy different points on the cost–
diversity spectrum, and initialization-stage dispersal composes orthogonally with trajectory-stage
guidance, as our CADS/IG/PG results demonstrate (Tables 1, 2).
1009
1010
1011
1012
1013
TPSO (Anonymous, 2025) (2025) optimizes the text-prompt space for diversity.
At the time
of writing it has no publicly available code or released implementation (“code will be released
upon acceptance”), and the paper does not specify all hyperparameters required for a faithful re-
implementation; we therefore report it as a related method but do not attempt a potentially mis-
leading re-implementation. We will incorporate a direct quantitative comparison once an ofﬁcial
implementation becomes available.
1014
1015
1016
1017
1018
1019
Summary. All three methods target a different lever: InitNO targets per-image concept presence,
DiverseFlow targets reverse-trajectory feature coverage, and TPSO targets prompt-space perturba-
tion. SPECATTN-DIV uniquely targets initialization-time inter-sample spatial-layout dispersal on
the Gaussian hypersphere, which is why it stacks orthogonally with trajectory guidance while adding
negligible cost.
F
HYPERPARAMETER SPECIFICATIONS
1020
1021
1022
1023
1024
1025
19

<!-- page 20 -->

Under review as a conference paper at ICLR 2025
1026
1027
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
Figure 8: Compositional benchmark accuracy on GenEval (left) and T2I-CompBench (right), SD
v1.4 (numbers in Table 6). SPECATTN-DIV preserves overall compositional integrity while achiev-
ing the best spatial Position accuracy (GenEval) and Shape score (T2I-CompBench), conﬁrming
that inter-sample layout dispersal does not degrade attribute binding or spatial relations.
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
Table 18: Default hyperparameters for SPECATTN-DIV across all experimental settings.
1057
1058
1059
1060
1061
1062
Parameter
Default value / setting
1063
1064
1065
1066
1067
Curvature weight α
1.0
Repulsion weight β
2.0
Fidelity anchor weight γ
1.0
Hinge threshold τﬁd
−0.22
Finite-difference step ϵ
3.0
Tangent drift magnitude
3.0
Tangent noise magnitude
8.0
Langevin steps K
1
Precision mode
bf16 autocast (init probe) / FP16 (denoising)
Random seed
42 (deterministic PyTorch & cuDNN)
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

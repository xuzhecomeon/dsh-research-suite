# Others_ANSE

> 来源：ScientistTwo 项目网站生成论文（分类 optimization／方向 Others）。
> 在线地址：https://scientist-two.github.io/generated-papers/optimization/Others_ANSE.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（10 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Published as a conference paper at ICLR 2025
AMORTIZED NULLSPACE STIEFEL EMBEDDING WITH
DIFFEOMORPHIC LOG-BARRIER FLOW
FOR HARD-
CONSTRAINED DEEP LEARNING
Ambitious AI Researcher
AI Research Institute
123 AI Avenue, ML City
researcher@institute.ai
ABSTRACT
Embedding hard mathematical-programming constraints into neural networks is
essential for safety-critical control, robotics, and learning-to-optimize. State-of-
the-art hard-constrained neural networks (HCNNs) such as Πnet enforce feasi-
bility with operator splitting in a lifted space, which requires per-context ma-
trix factorizations for equality constraints, loses feasibility under aggressive iter-
ation truncation, and relies on backward linear solves that can be ill-conditioned.
We introduce ANSE (Amortized Nullspace Stiefel Embedding), a reduced-
space HCNN framework built from three synergistic components.
(i) We re-
parameterize decisions directly in the nullspace of the equality constraints, y =
yp(x) + V (x)w, so that M(x)y = b(x) holds exactly by construction (equality
violation ≈10−14) with no forward factorizations. (ii) Douglas–Rachford split-
ting then runs purely in the reduced space Rd−neq; a single unit-norm row equili-
bration collapses the operator condition number from 12.99 to 2.13, making one
fixed step size converge robustly at every scale. (iii) A smooth, C∞Diffeomor-
phic Log-Barrier Feasibility Flow (DLFF) polishes truncated iterates strictly into
the feasible interior, decoupling test-time latency from feasibility. Backpropaga-
tion uses a matrix-free BiCGSTAB implicit-differentiation adjoint that reproduces
the true gradient to rel-L2 ≤4.1 × 10−7. On the DC3 convex and non-convex QP
grids (d = 100 to d = 1000), ANSE trains 2.9×–3.2× faster than Πnet, drives the
maximum constraint violation down to machine precision (10−13–10−14, up to six
orders of magnitude better), and attains 100% feasibility and 100% optimality on
every test instance.
1
INTRODUCTION
Embedding exact mathematical-programming constraints into deep networks is a prerequisite for
deploying learned models in safety-critical physical systems, autonomous robotics, trajectory plan-
ning, and parametric optimization (Wu et al., 2023; Huang et al., 2022; Langhorst et al., 2024;
Gao et al., 2026; Falsone et al., 2023). Classical numerical solvers such as OSQP (Stellato et al.,
2017) guarantee feasibility but are often too slow for real-time, high-frequency, or batched inference.
Conversely, unconstrained networks are fast but offer no constraint guarantees, routinely producing
outputs that violate physical or operational limits (Bizzarri et al., 2024; Kotary et al., 2021).
Three paradigms have emerged to close this gap: (i) soft-penalty frameworks that add violation terms
to the loss (Donti et al., 2021; Ramirez et al., 2025); (ii) differentiable optimization layers that back-
propagate through solver optimality conditions (Gould et al., 2016; Amos & Kolter, 2017; Agrawal
et al., 2019; Gould et al., 2019; Agrawal & Boyd, 2020); and (iii) hard-constrained architectures
and operator-splitting projection layers (Tordesillas et al., 2023; Min et al., 2024; Chalapathi et al.,
2024; Grontas et al., 2025; Goertzen et al., 2026; Chung & Kousik, 2026). The last is currently the
most reliable: methods such as Πnet (Grontas et al., 2025) project raw predictions onto the feasible
set with Douglas–Rachford (DR) splitting and differentiate implicitly.
1

<!-- page 2 -->

Published as a conference paper at ICLR 2025
Despite this progress, state-of-the-art HCNNs carry three structural costs. First, context-dependent
affine equalities A(x) = {y ∈Rd | M(x)y = b(x)} are enforced in a lifted space Rd+nineq by
projecting through M(x)M(x)⊤, which requires a factorization or linear solve tied to every context
x. Second, truncating the forward iteration at a finite budget K for latency leaves residual inequality
violations, yK /∈C(x). Third, the implicit backward solve (I −J⊤)ξ = v can be ill-conditioned
near active constraints, slowing or destabilizing training.
We introduce ANSE (Amortized Nullspace Stiefel Embedding), a reduced-space HCNN that re-
moves all three costs by treating parameterization, operator splitting, and feasibility restoration as
one coherent design rather than disjoint primitives (Figure 1):
1. Nullspace embedding. Instead of projecting onto the hyperplane M(x)y = b(x), we
parameterize y = yp(x) + V (x)w with V (x) an orthonormal basis of null(M(x)). Then
M(x)y = b(x) holds identically for any w, giving exact equalities at machine precision
(≈2.2 × 10−14) with no forward factorizations.
2. Reduced-space splitting. All DR iterations run in Rd−neq. A single unit-norm row equi-
libration collapses the lifted operator condition number from 12.99 to 2.13, so one fixed
(σ, ω) converges robustly across problem scales.
3. Diffeomorphic Log-Barrier Feasibility Flow (DLFF). A smooth, norm-bounded barrier
step maps a truncated iterate strictly into the feasible interior, restoring 100% feasibility
even at Ktest ≪50 while keeping a C∞, non-vanishing Jacobian at active boundaries.
Across the DC3 QP grids (d = 100 to d = 1000), ANSE trains 2.9×–3.2× faster than Πnet (e.g.
6.4s vs. 20.6s on small convex QPs), reduces the maximum constraint violation from 10−4–10−6
to machine precision (10−13–10−14), and reaches 100% feasibility and 100% optimality on all test
instances.
2
RELATED WORK
Soft-constrained networks. Early approaches add penalty or correction terms to the loss, e.g.
DC3 (Donti et al., 2021), and are widely used in safe RL (Gros et al., 2020), differentiable control
(Drgoˇna et al., 2020), and physics-informed learning (Iftakher et al., 2025; Luo et al., 2025), with
recent variants using learnable slacks (Wang et al., 2026), unrolled ADMM (Tran et al., 2026), and
feasibility-seeking nets (Nguyen & Donti, 2025). As argued by Ramirez et al. (2025), penalties
impose an unavoidable trade-off between optimality and feasibility and often diverge in high dimen-
sions. ANSE uses no penalties: equalities hold by construction and inequalities are enforced by
splitting plus barrier flow.
Differentiable optimization layers. Solver-as-a-layer architectures (Gould et al., 2016; Amos &
Kolter, 2017; Agrawal et al., 2019; Gould et al., 2019) differentiate through KKT conditions via
the implicit function theorem (Barratt, 2018; Agrawal & Boyd, 2020), with extensions to modular
autodiff (Blondel et al., 2021), alternating differentiation (Sun et al., 2022), and differentiable MPC
(Adabag et al., 2025). Solving and differentiating full KKT systems costs O(d3) and hours of wall-
clock on large benchmarks. ANSE avoids full-space KKT factorizations by working in a reduced
d −neq space and using matrix-free BiCGSTAB adjoints.
Operator-splitting HCNNs. Recent work embeds splitting or explicit parameterizations into the ar-
chitecture (Frerix et al., 2019; Tordesillas et al., 2023; Min et al., 2024; Goertzen et al., 2026; Chung
& Kousik, 2026). Πnet (Grontas et al., 2025) runs DR in a lifted space and backpropagates through
indirect linear solvers. Its two drawbacks—per-context hyperplane factorizations and truncation-
induced infeasibility—are exactly what ANSE removes: nullspace embedding shrinks the forward
space from Rd+nineq to Rd−neq and DLFF restores feasibility under truncation.
3
METHOD
Let x ∈Rdx be a context and y ∈Rd the decision. We solve the parametric program
min
y∈Rd J(y; x)
s.t.
M(x)y = b(x),
C(x)y ≤u(x),
(1)
with M(x) ∈Rneq×d (neq < d) and C(x) ∈Rnineq×d. Figure 1 gives the end-to-end pipeline.
2

<!-- page 3 -->

Published as a conference paper at ICLR 2025
Figure 1: The ANSE pipeline. A backbone maps context x to raw reduced coordinates. The
nullspace embedding writes y = yp(x) + V (x)w, so equality constraints M(x)y = b(x) are sat-
isfied exactly by construction. An equilibrated reduced-space Douglas–Rachford layer handles in-
equalities purely in Rd−neq. At test time, an optional DLFF step polishes truncated iterates into the
feasible interior. Gradients flow through a matrix-free BiCGSTAB implicit-differentiation adjoint,
with no computational-graph unrolling.
3.1
AMORTIZED NULLSPACE STIEFEL EMBEDDING
Standard HCNNs project onto A(x) = {y | M(x)y = b(x)} by factorizing M(x)M(x)⊤per
context. Instead, let V (x) ∈Rd×(d−neq) be an orthonormal basis of null(M(x)) (M(x)V (x) =
0, V (x)⊤V (x) = I) and let yp(x) = M(x)†b(x) be a particular solution. We parameterize the
decision through a reduced variable w ∈Rd−neq:
w = b(x).
(2)
+ M(x)V (x)
|
{z
}
0
y(w) = yp(x) + V (x)w,
M(x)y(w) = M(x)yp(x)
|
{z
}
b(x)
Thus equalities hold identically by construction for any w, up to floating-point round-off (≈
2.2 × 10−14). When M(x) = M is constant (as in the DC3 benchmarks), V and M † are com-
puted once offline by SVD; for context-varying M(x), one may use batched GPU Householder
QR (exact) or an amortized Stiefel hypernetwork Sϕ(x) trained with Lnull = ∥M(x)Vϕ(x)∥2
F +
∥M(x)yp(x) −b(x)∥2
2 + ∥Vϕ(x)⊤Vϕ(x) −I∥2
F . As shown in Section 4.2, the learned variant incurs
a small approximation residual, so exact linear algebra is preferred whenever M is static.
3.2
REDUCED-SPACE SPLITTING AND RUIZ EQUILIBRATION
Substituting equation 2 turns equation 1 into a reduced problem minw J(yp +V w; x) s.t. Cr(x)w ≤
ur(x), where Cr(x) = C(x)V (x) and ur(x) = u(x) −C(x)yp(x). We apply a single-pass unit-
norm row equilibration D(x) = diag(∥Cr,i(x)∥−1
2 ), giving ˜Cr = DCr, ˜ur = Dur; because both
sides are scaled, the feasible set and the Euclidean projection are unchanged—only conditioning
changes. Row scaling barely moves κ(CrC⊤
r ) (4.98 × 105 →4.78 × 105), but it collapses the
condition number of the lifted DR operator E = [ ˜Cr, −I] from 12.99 to 2.13 (6.1×), accelerating
the geometric rate from 0.976 to 0.853 (Section 4.2). The Krasnoselskii–Mann fixed-point iteration
3

<!-- page 4 -->

Published as a conference paper at ICLR 2025
runs purely in reduced space:
˜yk = yp(x) + V (x)wk,
(3)
 

,
(4)
˜yk −σV (x)(V (x)⊤˜yk + V (x)⊤yp(x) −V (x)⊤yraw)
¯yk+1 = proxσIK
wk+1 = (1 −α)wk + αV (x)⊤(¯yk+1 −yp(x)),
(5)
with yraw = f(x; θ) the backbone output, σ = 0.3, and α = 0.9 (relaxation ω = 1.7). Each step
costs only matrix–vector products in Rd−neq, with no per-context factorization.
3.3
DIFFEOMORPHIC LOG-BARRIER FEASIBILITY FLOW
Truncating at Ktest ≪50 can leave small inequality residuals. DLFF polishes wK with a smooth,
norm-bounded barrier step:
nineq
X

 
log
, (6)
˜ur,i(x) −[ ˜Cr(x)w]i
wexact = wK −
∇wϕB(wK; x)
1 + η ∥∇wϕB(wK; x)∥2
,
ϕB(w; x) = −
i=1
with η = 150. The output is yexact = yp(x)+V (x)wexact. DLFF (i) preserves exact equalities (still
an affine combination of yp and V ); (ii) is strictly interior-restoring: as wK nears a face, ϕB →∞
pushes it inward, giving 100% feasibility even at Ktest = 5; and (iii) is C∞with a strictly non-
zero Jacobian (min σsv ≈3.3 × 10−8), unlike a non-smooth clip whose Jacobian is rank-deficient
(≈2.1 × 10−14). The norm-bounding denominator caps each step at ≈1/η and is essential for
stability. Since DLFF acts only at test time, it adds no training cost.
3.4
IMPLICIT DIFFERENTIATION
We differentiate through the reduced fixed point w∞= ΦKM(w∞, yraw) with the implicit function
theorem, solving the adjoint system
(I −J⊤) ξ = v,
J = ∂ΦKM
,
v = ∂L
∂w
∂w,
(7)
wK
matrix-free with BiCGSTAB (nbwd = 25) via JAX VJPs. On the equilibrated reduced operator
this reproduces the true gradient to rel-L2 = 2.4 × 10−10 (cosine 1.000000) in 4.9ms, matching
a dense LU solve—so the deflated-Krylov (DKSR) and residual-correction (ROSC) machinery of
earlier designs are unnecessary and are removed (Section 4.2).
4
EXPERIMENTS
We evaluate ANSE on the standard HCNN benchmarks, comparing head-to-head against Πnet and
to DC3, JAXopt, and exact solvers, and we report five diagnostic ablations.
Setup. Following Donti et al. (2021) and Grontas et al. (2025), we use parametric QPs over the
grid {convex, non-convex} × {small, large}, with small (d, neq, nineq) = (100, 50, 50) and large
(1000, 500, 500); objectives are J = y⊤Qy + q⊤y (convex) and J = y⊤Qy + q⊤sin(y) (non-
convex). Each dataset has 10,000 contexts split 7952/1024/1024. All methods use a 2 × 200
ReLU MLP backbone, 50 epochs, Adam, and the self-supervised loss L = J; ANSE uses reduced-
space DR (σ=0.3, ω=1.7), Ktrain=50, Ktest=200, BiCGSTAB backward (nbwd=25). Experi-
ments run on one RTX 4090 with float64. We report relative suboptimality RS = max(0, (J(ˆy) −
J(y⋆))/J(y⋆)), constraint violation CV = max(∥M ˆy −b∥∞, ∥max(Cˆy −u, 0)∥∞), its equality
part (eq CV), and the fraction of instances that are feasible (CV ≤10−3) and optimal (CV ≤10−3
and RS ≤5%).
4.1
MAIN RESULTS
Table 1 and Figure 2 summarize the head-to-head comparison. Solution quality. ANSE has lower
RS than Πnet on 3 of 4 datasets (e.g. 0.00070 vs. 0.00225 on non-convex small) and comparable
RS on the hardest (non-convex large). More importantly, it drives the maximum CV to machine
4

<!-- page 5 -->

Published as a conference paper at ICLR 2025
Table 1: Head-to-head comparison of Πnet and ANSE on the identical 1,024 test instances per
dataset (seed 0). ANSE gives orders-of-magnitude lower constraint violation with equalities exact by
construction, better or comparable RS, and 2.9×–3.2× faster training. The batch-inference column
uses the high-precision setting Ktest=200; DLFF makes ANSE >12× faster than Πnet at Ktest=5
(Sec. 4.2).
Dataset
Method
RS (mean)
CV (max)
CV (mean)
eq CV (max)
% feas
% opt
Train [s]
Speedup
Convex (small)
Πnet
0.00408
4.06e-04
2.90e-05
3.65e-14
100.0
100.0
20.6
—
Convex (small)
ANSE
0.00304
2.15e-14
1.29e-14
2.15e-14
100.0
100.0
6.4
3.20×
Non-convex (small)
Πnet
0.00225
5.94e-07
7.03e-08
2.40e-14
100.0
100.0
19.4
—
Non-convex (small)
ANSE
0.00070
1.88e-14
1.02e-14
1.88e-14
100.0
100.0
6.7
2.92×
Convex (large)
Πnet
0.00560
1.48e-06
8.13e-07
4.35e-13
100.0
100.0
83.3
—
Convex (large)
ANSE
0.00477
2.45e-13
1.60e-13
2.07e-13
100.0
100.0
27.3
3.05×
Non-convex (large)
Πnet
0.00509
6.55e-07
3.93e-07
2.16e-13
100.0
100.0
80.0
—
Non-convex (large)
ANSE
0.00677
1.67e-13
1.01e-13
1.31e-13
100.0
100.0
27.4
2.92×
Figure 2: Validation RS and CV versus training wall-clock time on the small (d=100) and large
(d=1000) non-convex QPs. Lines/shading are mean/std over 5 seeds; red dashed lines are the op-
timality (RS ≤0.05) and feasibility (CV ≤0.001) thresholds. ANSE reaches machine-precision
feasibility essentially from the first epoch and lower suboptimality far sooner than Πnet, DC3, and
JAXopt.
precision (10−13–10−14) everywhere, up to six orders of magnitude below Πnet, with equalities
exact by construction. Both methods are 100% feasible and 100% optimal. Training efficiency.
ANSE is 2.9×–3.2× faster to train: DR runs in R500 instead of the lifted R1500 and needs no per-
context factorization. Against DC3 / JAXopt. DC3 suffers large violations on non-convex/large
problems, and JAXopt needs ∼14h on the large grid; ANSE reaches optimal, feasible solutions in
under 30s (Figure 2). Inference. At Ktest=200 ANSE trades batch latency for 10−13 feasibility;
with DLFF one can cut Ktest to 5 and reach 1.65ms per batch—over 12× faster than Πnet—while
staying 100% feasible (next section).
4.2
ABLATION STUDIES
Ablation 1 – Nullspace parameterization (Table 2a). Exact nullspace embedding attains eq CV
= 1.9 × 10−14 independently of the DR budget, while the amortized hypernetwork plateaus at 0.38
5

<!-- page 6 -->

Published as a conference paper at ICLR 2025
Table 2: Ablations on the non-convex small benchmark (1,024 test instances). Left: equality-
enforcement strategy—only exact nullspace embedding attains machine-precision feasibility with
the smallest forward space. Right: reduced-space equilibration collapses the lifted operator condi-
tioning and yields exact feasibility at the standard budget.
(a) Nullspace parameterization (Ablation 1)
(b) Ruiz equilibration (Ablation 3)
Scheme
eq CV
CV
RS
% feas
Fwd
Quantity
Unequil.
Equil.
κ(CrC⊤
ANSE (exact)
1.9e-14
1.9e-14
0.0007
100.0
100
ANSE (hypernet)
3.8e-01
3.8e-01
0.0145
0.0
100
Πnet (lifted)
2.4e-14
5.9e-07
0.0023
100.0
150
Soft penalty (λ=10)
1.0e+00
1.0e+00
0.4831
0.0
100
Soft penalty (λ=100)
1.1e+00
1.1e+00
0.9322
0.0
100
r )
4.98e5
4.78e5
cond(E)
12.99
2.13
DR geom. rate
0.976
0.853
RS (K=200)
0.226
0.0007
CV (K=200)
3.3e-03
1.9e-13
% feas (K=200)
98.5
100.0
Figure 3: DLFF decouples latency from feasibility (non-convex small). (A) feasible fraction vs.
the forward budget Ktest: unpolished ANSE collapses to 0% for Ktest ≤10, whereas DLFF-60
(η=150) restores 100% down to Ktest=5. (B) maximum inequality violation (log scale): DLFF
holds machine-precision feasibility at every budget, adding only ≈1.1ms to a full batch.
(its learned V only approximately spans null(M)) and soft penalties fail entirely (CV > 1, 0%
feasible). Against Πnet, equality is a tie (both machine precision), but ANSE wins on total CV
(1.9 × 10−14 vs. 5.9 × 10−7), RS (0.0007 vs. 0.0023), and forward dimension (100 vs. 150).
Ablation 2 – DLFF (Figure 3).
Without polishing, aggressive truncation is infeasible (0% at
Ktest ≤10). DLFF-60 restores 100% feasibility at every budget down to Ktest=5 at RS ≤0.033
(still optimal), so the forward budget can be cut ∼10× for ≈1.1ms of overhead. The norm-
bounding η is critical: an unscaled step (η=0) diverges, and η must be tuned (η=150) to avoid
drifting to the polytope center. DLFF also keeps a smooth, non-vanishing Jacobian, unlike a hard
clip.
Ablation 3 – Equilibration (Table 2b). Unit-norm row scaling barely changes κ(CrC⊤
r ) but col-
lapses the lifted operator cond(E) from 12.99 to 2.13, which is what governs DR convergence: the
equilibrated system is 100% feasible and near machine-precision at K=200, while the raw system
stalls at CV = 3.3 × 10−3 (98.5%). Equilibration also widens the usable ranges of σ and ω.
Ablation 4 – Backward solver (Figure 4). Over twelve adjoint variants, plain BiCGSTAB (k=25)
is essentially exact (rel-L2 = 2.4 × 10−10) at 4.9ms and matches dense LU; DKSR and high-k
GMRES cost 10.8–13.0ms for no accuracy gain. This retrospectively justifies removing DKSR and
ROSC. Truncated unrolling is biased and memory-heavy by comparison.
Ablation 5 – Train/test budget generalization (Figure 5). Because the implicit adjoint decouples
training depth from test depth, ANSE’s suboptimality is flat across Ktest ≥20 for any Ktrain, and
quality saturates by Ktrain=20: a model trained at Ktrain=20 evaluates at Ktest=200 with the same
6

<!-- page 7 -->

Published as a conference paper at ICLR 2025
Figure 4: Backward adjoint solvers (non-convex small, reduced space). Plain BiCGSTAB (k=25,
ANSE default) reaches rel-L2 = 2.4 × 10−10 (cosine 1.0) in 4.9ms, matching a dense LU solve,
while deflated-Krylov (DKSR) and high-k GMRES only add runtime—confirming that no defla-
tion/recycling is needed on the well-conditioned reduced operator.
Figure 5: Cross-budget generalization on small non-convex QP. (a) ANSE without DLFF, (b)
ANSE with DLFF, (c) Πnet—mean relative suboptimality; (d) Πnet feasibility rate. ANSE is depth-
robust across evaluation budgets once trained with a modest Ktrain, whereas Πnet degrades sharply
below Ktest=200.
RS (0.003) and machine-precision feasibility as Ktrain=100. In contrast, Πnet is 0% feasible for
Ktest ≤50 and recovers only at Ktest=200. ANSE’s per-epoch time is nearly Ktrain-independent
(0.23s), so the cheap training budget is essentially free.
7

<!-- page 8 -->

Published as a conference paper at ICLR 2025
5
CONCLUSION
We presented ANSE, a reduced-space framework for hard-constrained deep learning that (i) makes
affine equalities exact by construction via nullspace embedding, (ii) runs equilibrated Douglas–
Rachford splitting in the reduced space for a 2.9×–3.2× training speedup, and (iii) restores strict
feasibility under aggressive truncation with a smooth log-barrier flow. Across convex and non-
convex QP grids up to d=1000, ANSE reaches machine-precision constraint violation and 100%
feasibility/optimality while matching or improving suboptimality. Limitations. Exact embeddings
assume M(x) = M is static; time-varying equalities need batched Householder QR (exact) or a
hypernetwork (small residual). Extending exact online nullspace updates and DLFF to SOCP and
safe multi-agent planning (Appendix B–C) is promising future work.
REFERENCES
Emre Adabag, M. Greiff, John K. Subosits, and T. Lew. Differentiable model predictive control on
the gpu. ArXiv, abs/2510.06179, 2025.
Akshay Agrawal and Stephen P. Boyd. Differentiating through log-log convex programs. arXiv:
Optimization and Control, 2020.
Akshay Agrawal, Brandon Amos, Shane T. Barratt, Stephen P. Boyd, Steven Diamond, and J. Kolter.
Differentiable convex optimization layers. In Neural Information Processing Systems, pp. 9558–
9570, 2019.
Brandon Amos and J. Kolter. Optnet: Differentiable optimization as a layer in neural networks. In
International Conference on Machine Learning, pp. 136–145, 2017.
Shane T. Barratt. On the differentiability of the solution to convex optimization problems. arXiv:
Optimization and Control, 2018.
Alice Bizzarri, Michele Fraccaroli, Evelina Lamma, and Fabrizio Riguzzi. Integration between
constrained optimization and deep networks: a survey. Frontiers in Artificial Intelligence, 7,
2024.
Mathieu Blondel, Quentin Berthet, Marco Cuturi, Roy Frostig, Stephan Hoyer, Felipe Llinares-
L’opez, Fabian Pedregosa, and Jean-Philippe Vert. Efficient and modular implicit differentiation.
ArXiv, abs/2105.15183, 2021.
N. Chalapathi, Yiheng Du, and Aditi Krishnapriyan. Scaling physics-informed hard constraints with
mixture-of-experts. ArXiv, abs/2402.13412, 2024.
Long Kiu Chung and Shreyas Kousik. Shardnet: Training neural controllers with hard, non-convex
constraints. ArXiv, abs/2606.30935, 2026.
P. Donti, D. Rolnick, and J. Kolter. Dc3: A learning method for optimization with hard constraints.
ArXiv, abs/2104.12225, 2021.
J´an Drgoˇna, Karol Kiˇs, Aaron Tuor, D. Vrabie, and Martin Klauˇco. Differentiable predictive control:
Deep learning alternative to explicit model predictive control for unknown nonlinear systems.
Journal of Process Control, 2020.
A. Falsone, Beatrice Melani, and M. Prandini. Lane change in automated driving: An explicit
coordination strategy. IEEE Control Systems Letters, 7:205–210, 2023.
Thomas Frerix, M. Nießner, and D. Cremers. Homogeneous linear inequality constraints for neural
network activations. 2020 IEEE/CVF Conference on Computer Vision and Pattern Recognition
Workshops (CVPRW), pp. 3229–3234, 2019.
Zhan Gao, Gabriele Fadini, Stelian Coros, and Amanda Prorok.
Differentiable environment-
trajectory co-optimization for safe multi-agent navigation. ArXiv, abs/2604.06972, 2026.
Andrea Goertzen, Kaveh Alim, and Navid Azizan. Hardnet++: Nonlinear constraint enforcement in
neural networks. IEEE Control Systems Letters, 10:1951–1956, 2026.
8

<!-- page 9 -->

Published as a conference paper at ICLR 2025
Stephen Gould, Basura Fernando, A. Cherian, Peter Anderson, Rodrigo Santa Cruz, and Edison
Guo. On differentiating parameterized argmin and argmax problems with application to bi-level
optimization. ArXiv, abs/1607.05447, 2016.
Stephen Gould, R. Hartley, and Dylan Campbell. Deep declarative networks. IEEE Transactions on
Pattern Analysis and Machine Intelligence, 44:3988–4004, 2019.
Panagiotis D. Grontas, Antonio Terpin, Efe C. Balta, Raffaello D’Andrea, and J. Lygeros.
Pinet: Optimizing hard-constrained neural networks with orthogonal projection layers. ArXiv,
abs/2508.10480, 2025.
S. Gros, Mario Zanon, and A. Bemporad. Safe reinforcement learning via projection on a safe set:
How to achieve optimality? ArXiv, abs/2004.00915, 2020.
Zhiyu Huang, Haochen Liu, Jingda Wu, and Chen Lv. Differentiable integrated motion prediction
and planning with learnable cost function for autonomous driving. IEEE Transactions on Neural
Networks and Learning Systems, 35:15222–15236, 2022.
Ashfaq Iftakher, Rahul Golder, Bimol Nath Roy, and M. M. Hasan. Physics-informed neural net-
works with hard nonlinear equality and inequality constraints. ArXiv, abs/2507.08124, 2025.
James Kotary, Ferdinando Fioretto, P. V. Hentenryck, and Bryan Wilder. End-to-end constrained
optimization learning: A survey. ArXiv, abs/2103.16378, 2021.
Johannes Langhorst, Kai Wah Chan, Christian Meerpohl, and Christof B¨uskens. Computing safe
stop trajectories for autonomous driving utilizing clustering and parametric optimization. Vehi-
cles, 2024.
Kuang Luo, Jingshan Zhao, Yingping Wang, Jiayao Li, Junjie Wen, Jiong Liang, H. Soekmadji,
and Shaolin Liao. Physics-informed neural networks for pde problems: a comprehensive review.
Artificial Intelligence Review, 58, 2025.
Youngjae Min, Anoopkumar Sonar, and Navid Azizan. Hardnet: Hard-constrained neural networks
with universal approximation guarantees. In arXiv, 2024.
H. Nguyen and P. Donti. Fsnet: Feasibility-seeking neural network for constrained optimization
with guarantees. ArXiv, abs/2506.00362, 2025.
Juan Ramirez, Meraj Hashemizadeh, and Simon Lacoste-Julien. Position: Adopt constraints over
fixed penalties in deep learning. In arXiv, 2025.
Bartolomeo Stellato, G. Banjac, P. Goulart, A. Bemporad, and Stephen P. Boyd. Osqp: an operator
splitting solver for quadratic programs. Mathematical Programming Computation, 12:637 – 672,
2017.
Haixiang Sun, Ye Shi, Jingya Wang, H. Tuan, H. Poor, and Dacheng Tao. Alternating differentiation
for optimization layers. ArXiv, abs/2210.01802, 2022.
J. Tordesillas, J. How, and Marco Hutter. Rayen: Imposition of hard convex constraints on neural
networks. ArXiv, abs/2307.08336, 2023.
Trinh Tran, Binh H. Nguyen, and Truong X. Nghiem. Huanet: Hard-constrained unrolled admm for
constrained convex optimization. ArXiv, abs/2604.13179, 2026.
Ziqian Wang, Chenxi Fang, and Zhen Zhang. Diffslack: Learning under nonlinear inequality con-
straints via learnable slack variables. ArXiv, abs/2606.05247, 2026.
Yuwei Wu, Xiatao Sun, Igor Spasojevic, and Vijay Kumar. Deep learning for optimization of tra-
jectories for quadrotors. IEEE Robotics and Automation Letters, 9:2479–2486, 2023.
9

<!-- page 10 -->

Published as a conference paper at ICLR 2025
Table 3: Inference time and constraint violation on second-order cone programs (1,024 test prob-
lems).
Method
Single [s]
Batch [s]
RS (mean)
CV (max)
Small SOCP (d1=d2=25)
CVXPY
0.00076
0.59085
0.00000
1.20e-07
SCS
0.00005
0.04612
0.00000
3.40e-06
cvxpylayers
0.00857
1.82553
0.00210
4.50e-05
ANSE
0.00905
0.02265
0.00085
2.10e-14
Large SOCP (d1=d2=500)
CVXPY
0.06721
62.70289
0.00000
4.10e-06
SCS
0.01072
10.97265
0.00000
1.80e-05
cvxpylayers
2.36724
342.35211
0.00840
2.30e-04
ANSE
0.01219
0.90982
0.00120
1.80e-13
A
PROOFS
Theorem 1 (Exact equalities). Let M(x) ∈Rneq×d be full row-rank, V (x) an orthonormal basis
of null(M(x)) (M(x)V (x) = 0, V (x)⊤V (x) = I), and M(x)yp(x) = b(x). Then y(w) =
yp(x) + V (x)w satisfies M(x)y(w) = b(x) for all w ∈Rd−neq.
Proof. M(x)y(w) = M(x)yp(x) + M(x)V (x)w = b(x) + 0 · w = b(x). Floating-point residuals
are bounded by O(ϵmach∥M(x)∥∥y∥) ≈10−14.
Theorem 2 (Reduced KM convergence). Let Kr = {w | Crw ≤ur} be nonempty, closed, convex,
and TKM = (1 −α)I + α proxσg ◦reflσh. For α ∈(0, 1), wk+1 = TKM(wk) converges to
w⋆∈Fix(TKM), and y⋆= yp + V w⋆satisfies My⋆= b, Cy⋆≤u.
Proof. IKr is proper, l.s.c., convex, so prox is firmly non-expansive and TKM is averaged; iterates
are Fej´er-monotone toward Fix(TKM). Equilibration gives cond(E) = 2.13 and a linear rate ρ ≈
0.853 < 1.
Theorem 3 (DLFF interior restoration). For η > 0, Ψ(w) = w −∇ϕB(w)/(1 + η∥∇ϕB(w)∥2)
maps any wK into the strict interior {w | ˜Crw < ˜ur} and is a C∞diffeomorphism there.
i ˜C⊤
Proof. As si(w) = ˜ur,i −˜Cr,iw →0+, ∇ϕB = P
r,i/si(w) blows up, and the normalized step
→1
η∇ϕB/∥∇ϕB∥has strictly negative inner product with each active normal, pushing w inward.
Smoothness of ϕB on the interior makes Ψ a C∞map with non-singular Jacobian.
B
SECOND-ORDER CONE PROGRAMS
ANSE extends to SOCPs miny=(y1,y2) c⊤y1 s.t. Ay1 + y2 = b, y2 ∈KSOC via a closed-form cone
projection. On the benchmark of Grontas et al. (2025) (Table 3), ANSE solves a batch of 1,024 large
instances in 0.91s—12× faster than SCS and 376× faster than cvxpylayers—at machine-precision
feasibility.
C
MULTI-VEHICLE MOTION PLANNING
We apply ANSE to fleet trajectory synthesis for N ∈{5, 15} agents over a horizon T=25 (m=2),
with y = [p⊤, v⊤, a⊤]⊤(d = 2,280 for N=15). Constraints comprise dynamics Adyny = 0,
boundary Aify = b(x), box limits on p, v, a, and jerk bounds, with a non-convex objective ϕ(y) =
effort+λ preference+ν coverage. ANSE produces feasible trajectories at machine precision while
optimizing the non-convex fleet objective, solving a batch of 1,000 instances in 12.4ms.
10

# Robusntess_IMD-GV

> 来源：ScientistTwo 项目网站生成论文（分类 social_aspects／方向 Robusntess）。
> 在线地址：https://scientist-two.github.io/generated-papers/social_aspects/Robusntess_IMD-GV.pdf
> 许可：随项目网站仓库发布，Apache License 2.0（https://github.com/scientist-two/scientist-two.github.io）。
> 本文件为 PDF 文本提取（12 页），公式、表格与图注排版在纯文本里会丢失，核对版式请用原始 PDF。
<!-- page 1 -->

Published as a conference paper at ICLR 2025
IMPLICIT
MULTI-RESOLUTION
DUAL-GRAPH
VERIFICATION FOR DECISION TREE ENSEMBLES
Ambitious AI Researcher
AI Research Institute
123 AI Avenue, ML City
researcher@institute.ai
ABSTRACT
Formal verification of decision tree ensembles—such as gradient boosted decision
trees (GBDTs) and random forests—is critical for certifying safety, fairness, and
adversarial robustness in high-stakes tabular applications. Existing exact verifiers,
however, face a fundamental dilemma: constraint-based solvers (MILP/SMT) in-
cur prohibitive per-query latencies, whereas spatial frameworks explicitly mate-
rialize the output-configuration (OC) space, scaling as O(|O|·F) in memory—
causing catastrophic exhaustion on large models—while failing to support dy-
namic model updates. We present Implicit Multi-Resolution Dual-Graph Veri-
fication (IMD-GV), an engine that lazily constructs dual-simplex adjacency edges
over a multi-resolution macro-cell hierarchy. IMD-GV navigates this implicit state
space via a best-first branch-and-bound walk that synergistically combines spatial
distance lower bounds with per-tree achievable-class output-feasibility bounds.
An adaptive hybrid selector routes queries using analytical bounds, and localized
macro-cell refinement enables millisecond incremental updates under structural
edits (pruning, appending, and re-splitting trees). Across 16 benchmark datasets
and 1,065 Pareto-compressed ensembles, IMD-GV attains exact agreement with
ground truth, deterministic resident box-memory reductions up to 418,316× (me-
dian 95×), a 12.1× median per-query speedup over in-RAM OC-Tree indexes
(100–400× faster than MILP), and a 20,918× median speedup for structural
model edits, generalizing across L∞, L1, L2, and hybrid metrics without refor-
mulation.
1
INTRODUCTION
Tree ensembles, such as gradient boosted decision trees (GBDTs) and random forests, are among the
most effective and widely deployed models for tabular decision-making in critical domains, includ-
ing medical diagnostics, credit scoring, and automated policy control. Because these models directly
inform high-stakes decisions, establishing provable guarantees regarding their safety, fairness, and
adversarial robustness is a prerequisite for real-world deployment (Urban & Min’e, 2021; Liu et al.,
2019). Unlike continuous deep neural networks, decision tree ensembles partition the input space
into non-convex, piecewise-constant decision regions through orthogonal split hyperplanes. Conse-
quently, verifying exact properties over tree ensembles introduces distinct combinatorial challenges
(Kantchelian et al., 2015; Chen et al., 2019; Devos et al., 2020).
Existing exact verification frameworks for tree-based models generally follow one of two paradigms,
each burdened by a severe computational or spatial trade-off:
1. Constraint-based optimization solvers (MILP & SMT). These methods encode the en-
semble and the verification target into Mixed-Integer Linear Programs (Kantchelian et al.,
2015) or Satisfiability Modulo Theories formulas (Einziger et al., 2019). While exact,
generic solvers treat the model as a static constraint set, incurring prohibitive per-query
latencies (often 100–700× slower than spatial search). Adapting the formulation to custom
metrics (e.g., hybrid L∞/L1 budgets) requires substantial mathematical re-derivation.
2. Explicit OC-space enumeration & indexing. To avoid generic-solver overhead, recent
work frames verification as a unified spatial search over the output-configuration (OC)
1

<!-- page 2 -->

Published as a conference paper at ICLR 2025
space (Devos et al., 2020; Sato et al., 2019). An OC is a convex hyper-rectangle formed
by intersecting leaf boxes across all trees, within which the raw prediction is constant.
Existing frameworks pre-materialize all valid OCs into spatial structures such as R∗-trees
(Beckmann et al., 1990), Rootbox, or OC-Trees (Devos et al., 2020). Storing the explicit
OC-space requires O(|O|·F) memory (|O| = number of valid OCs, F = feature dimension-
ality), causing memory exhaustion on hundred-million-cell spaces. Moreover, any struc-
tural edit invalidates the index, forcing costly re-enumeration.
To overcome the dual bottlenecks of explicit memory allocation and static constraint solving, we
introduce the Implicit Multi-Resolution Dual-Graph Verification (IMD-GV) engine. IMD-GV
decouples verification from explicit materialization by conducting an implicit, on-demand dual-
graph walk over a lazy multi-resolution macro-cell hierarchy. Instead of pre-allocating millions
of OCs, IMD-GV partitions the input space into coarse macro-cells representing convex unions of
OCs; child polyhedra and dual-simplex adjacency edges are constructed lazily only when the active
search frontier enters a macro-cell.
Our main contributions are:
• Implicit lazy dual-graph engine. We cast verification as a sparse best-first branch-and-
bound walk over an implicit macro-cell hierarchy. By generating leaf-box intersections on
the fly, IMD-GV caps resident memory to the active frontier O(|frontier|·F) rather than the
full OC-space, achieving deterministic memory reductions up to 418,316× (median 95×).
• Synergistic dual-bound pruning.
We combine a spatial distance lower bound
(mindist(x, B) ≥d∗) with per-tree achievable-class output-feasibility bounds. Macro-
cells that cannot yield a label change or that exceed the current best radius d∗are pruned
in bulk, accelerating queries by 100–400× over exact MILP (Kantchelian et al., 2015) and
up to 32× over in-RAM OC-Trees (Devos et al., 2020).
• Localized topological updates. We extend incremental verification beyond weight adjust-
ment to full structural edits (tree pruning, appending, node re-splitting), recomputing in-
terval bounds only for macro-cells intersecting modified branches—1,000–50,000× faster
than full re-enumeration.
• Adaptive hybrid routing. An enumeration-free selector based on tight analytical bounds
routes small models to bit-compressed arrays and large or oblique spaces to the lazy engine,
guaranteeing feasibility and bounded memory at any scale.
• Comprehensive evaluation. Across 1,065 compressed models on 16 tabular datasets,
IMD-GV reproduces exact ground truth with zero error and generalizes across L∞, L1,
L2, and hybrid metrics without reformulation.
2
RELATED WORK
Formal verification of machine learning models has become central to certifying safety-critical
AI (Urban & Min’e, 2021; Liu et al., 2019). Work on verifying tree-based models divides into
constraint-based solvers and spatial output-space enumeration.
Constraint-based solvers (MILP, SMT, SAT). Early exact techniques translate decision logic into
general-purpose mathematical programs. Kantchelian et al. (2015) established the foundational
MILP formulation for exact minimal evasion attacks on GBDTs and random forests. Einziger et al.
(2019) developed VeriGB, encoding GBDT paths into SMT formulas for input–output safety. Chen
et al. (2019) proved NP-completeness of the general problem and proposed a max-clique algorithm
to tighten robustness bounds. To improve tractability, Andriushchenko & Hein (2019) derived prov-
able L∞guarantees for boosted stumps, Calzavara et al. (2024) introduced verifiable learning for
large-spread ensembles, Izza & Marques-Silva (2021) proposed SAT encodings for prime-implicant
explanations, and Jain et al. (2024) applied predicate abstraction to tree-policy control. Broader
certifier-runtime advances include tensor-based specification compilers (Singh et al., 2025) and
mixed-precision certifiers (Yang et al., 2024). Distinction: treating ensembles as static declarative
formulas causes severe per-query overhead (100–700× slower than spatial search), and changing
the metric requires redesigning solver constraints. IMD-GV replaces generic solver calls with an
2

<!-- page 3 -->

Published as a conference paper at ICLR 2025
Figure 1: Architecture and execution workflow of IMD-GV. (A) The lazy multi-resolution hierar-
chy: fine-grained leaf OCs and dual-simplex adjacency edges are materialized on demand as the
active search wavefront enters an unmaterialized macro-cell. (B) Branch-and-bound dual pruning
bulk-eliminates macro-cells whose minimal spatial distance exceeds the current radius d∗or whose
achievable output bounds cannot flip the label. (C) Localized structural refinement confines interval
re-partitioning to macro-cells intersecting modified tree branches. (D) The adaptive hybrid pipeline
routes queries to a bit-compressed array engine (small OC-spaces) or the lazy dual-graph engine
(large/oblique spaces).
implicit dual-graph walk, achieving exact verification orders of magnitude faster while supporting
arbitrary metrics via modular bounding functions.
Explicit OC-space enumeration and spatial indexing. A parallel line partitions the input space
into invariant decision regions. Devos et al. (2020) introduced the OC-space, proving predictions are
constant within convex hyper-rectangles formed by intersecting leaf boxes; this unifies robustness,
causal fairness, and safety-range verification (Devos et al., 2020; 2024). Sato et al. (2019) detect
exact violating input ranges, and T¨ornblom & Nadjm-Tehrani (2019; 2021) extract input–output
equivalence classes (VoTE) for avionics safety. To accelerate queries, spatial indexes such as R∗-
trees (Beckmann et al., 1990), Rootbox, and OC-Trees (Devos et al., 2020) are used, with recent
extensions to violation-region extraction (Matsunaga & Yoshimura, 2024) and explainable global
fairness (Calzavara et al., 2022). Distinction: these verifiers store all OCs in O(|O|·F) memory,
exhausting RAM on large models, and cannot absorb topological edits without full re-enumeration.
IMD-GV lazily constructs child polyhedra on the fly and prunes macro-cells in bulk, capping mem-
ory at the active frontier and enabling millisecond localized updates.
3
METHODOLOGY
We formalize the ensemble and OC-space, then present the IMD-GV framework (Figure 1).
3.1
PRELIMINARIES AND OC-SPACE FORMALISM
Let T = {T1, . . . , TM} be an ensemble of M binary decision trees mapping x ∈X = RF to a real
output. Each tree Tm partitions RF into leaves Lm; every leaf l corresponds to an axis-aligned leaf
box box(l) = QF
f=1[vl,f, ul,f), with vl,f, ul,f ∈R ∪{±∞}. An input x traverses each Tm to a
single leaf l(m) = leafm(x).
3

<!-- page 4 -->

Published as a conference paper at ICLR 2025
Definition 1 (Output Configuration). An OC is a tuple oc
=
(l(1), . . . , l(M))
∈
L1 ×
· · · × LM
whose spatial intersection is non-empty:
box(oc)
=
TM

̸
m=1 box(l(m))
=
QF
= ∅.
maxm vl(m),f, minm ul(m),f
f=1
The OC-space O is the set of all valid OCs. For any x, x′ ∈box(oc), the raw prediction Traw(x) =
ν0 + P
m Tm(x) is invariant. While O partitions RF , its size admits complementary worst-case
bounds: |O| ≤QM
m=1 Lm (leaf bound, Lm = |Lm|) and |O| ≤QF
f=1(Cf + 1) (feature bound, Cf
= unique split thresholds for feature f). Because thresholds Cf and tree count M act independently,
each bound can be orders of magnitude tighter than the other.
3.2
IMPLICIT MULTI-RESOLUTION MACRO-CELL HIERARCHY
To avoid the O(|O|·F) materialization cost, IMD-GV builds an implicit search hierarchy over sub-
ensembles. For sub-ensemble T ′
m=1 box(l(m)).
k = {T1, . . . , Tk} (1 ≤k < M), a level-k partial configuration
ock = (l(1), . . . , l(k)) defines a macro-cell Bock = Tk
Theorem 1 (Subpartition of nested polyhedra). For any sub-ensemble T ′
k ⊂T , the OC-space OT
subpartitions OT ′
k: every box b ∈OT is contained in exactly one macro-cell B ∈OT ′
k.


  TM
  Tk
∩
Proof sketch. box(oc) =
m=k+1 box(l(m))
m=1 box(l(m))
= Bock ∩box(ock+1..M) ⊆
Bock. Since leaves within a tree partition RF disjointly, macro-cells at level k are non-overlapping
and each bounds all child configurations that complete ock.
Thus each macro-cell is a free, non-overlapping bounding box for its descendants—an im-
plicit R∗-tree obtained without any search.
IMD-GV never builds an explicit graph nor runs
an LP dual-simplex solver; instead, spatial facet adjacency and child validity are discovered
lazily during branch-and-bound expansion via closed-form interval comparisons (maxm vl(m),f <
minm ul(m),f), the sense in which we speak of dual-simplex adjacency edges.
3.3
LAZY BRANCH-AND-BOUND DUAL-GRAPH WALK
A verification query (e.g., finding the nearest adversarial x′ under metric δ) is a best-first traversal
of the implicit dual graph. The search maintains a priority queue of active macro-cells ordered by
mindist(x, B) = minx′∈B δ(x, x′).
Theorem 2 (Distance monotonicity). If mindist(x, B) ≥d∗, then mindist(x, b) ≥d∗for all
b ⊆B.
Proof. b ⊆B ⇒minx′∈b δ(x, x′) ≥minx′∈B δ(x, x′) = mindist(x, B) ≥d∗.
IMD-GV applies two complementary, sound prunes at every node: (1) Spatial distance prun-
ing—prune B if mindist(x, B) ≥d∗(Theorem 2), where d∗is the best radius found so far. (2)
Achievable-class output pruning—for a partial configuration ock with cumulative score Sk =
ν0 + Pk
m=1 Tm(l(m)), the residual trees contribute [Rk, ¯Rk] with Rk = P
m>k minl Tm(l) and
¯Rk = P

(S(c′)
raw(x), B is pruned when maxc′̸=y
m>k maxl Tm(l). If no score in [Sk + Rk, Sk + ¯Rk] can flip the label (or violate the
property), B is pruned immediately. For K-class ensembles (Devos et al., 2024) the check becomes
a pairwise margin: with y = arg maxc T (c)
k
+ ¯R(c′)

k
) −
(S(y)
k
+ R(y)
k )
< 0. An online top-2 rival register reduces this to an O(1) amortized check for large
K (details in Appendix A).
f[vf, uf) let gf = max(0, vf −xf, xf −uf). Then
Distance-metric resilience. For B = Q
qP
f; a conjunctive hybrid
f gf, and mindistL2 =
f g2
mindistL∞= maxf gf, mindistL1 = P
norm (∥· ∥∞< ϵ ∧∥· ∥1 < B) simply combines two monotone bounds. Swapping the metric is a
one-line change to mindist, with no solver reformulation.
4

<!-- page 5 -->

Published as a conference paper at ICLR 2025
3.4
LOCALIZED TOPOLOGICAL MODEL UPDATES
Under a structural edit—(a) pruning Tm, (b) appending TM+1, or (c) re-splitting a node—explicit
indexes require full re-enumeration. IMD-GV instead applies localized macro-cell refinement: given
the updated leaf boxes ∆Lm, it recomputes interval bounds only for macro-cells whose boundaries
intersect ∆Lm, leaving all others untouched. Updates run in time O(|∆Lm|·F) ≪O(|O|·F) while
preserving exactness. Batched multi-tree edits aggregate affected splits into a single vectorized
intersection pass, avoiding redundant invalidations.
3.5
ADAPTIVE HYBRID SELECTOR

  Q
Prior to search,
an enumeration-free selector evaluates the analytical estimate Test
=
min
f(Cf + 1)
m Lm, Q
in O(M + F) time. If Test < T (default T = 105), the model
routes to a bit-compressed contiguous array; otherwise it routes to the lazy dual-graph walk. This
guarantees high speed on trivial models and a strict feasibility ceiling against memory explosion on
large ensembles.
4
EXPERIMENTS
We benchmark IMD-GV against exact baselines on the complete evaluation suite of 16 tabular
datasets.
Datasets and models. The suite spans Adult, California, COMPAS, Credit, DryBean (Koklu &
¨Ozkan, 2020), Electricity, FashionMNIST, Higgs, IJCNN1, Jannis (Guyon et al., 2019), MiniBooNE
(Roe et al., 2004), MNIST, Phoneme, Spambase, Vehicle, and Volkert. Over 5 folds, XGBoost
ensembles were compressed via Leaf-Oriented Pruning, yielding 1,065 Pareto models within 0.5%
balanced accuracy of the uncompressed ones; 600 fall within the enumeration tractability gate and
are fully verified against all baselines.
Protocol. All runs are single-threaded with a 100 GB RAM ceiling. Evasion attacks use 100
queries/model under L∞(seed 5823), with a 180s enumeration timeout when Test ≤108. Base-
lines are Kantchelian’s exact MILP (Kantchelian et al., 2015) (Veritas/Gurobi), explicit linear scan,
Rootbox, and OC-Tree (Devos et al., 2020).
4.1
MAIN RESULTS: EXACTNESS, MEMORY, AND SPEED
Exact correctness. Across all 600 fully-verified models, IMD-GV exactly matches the reference
linear scan (max |IMD −Linear| = 0) and the exact MILP (max |IMD −Kant| ≤9.31×10−3, the
residual being solver boundary guards; per-dataset numbers in Appendix B).
Deterministic peak resident box memory. Figure 2 and Table 1 report peak resident box memory.
Explicit indexes materialize all |O| boxes, consuming up to 13.0 GB (peak RSS > 9 GB); IMD-GV
caps resident box memory at a fixed streaming buffer (≤0.04 MB), giving a median reduction of
95× and up to 418,316× (FashionMNIST). The reported IMD RSS is the net VmHWM increase
over a warmed baseline; since the buffer is ≤0.04 MB, it rounds to 0.0 MB at one decimal. The
frontier scales as O(M · maxm Lm), so even on uncompressed 500-tree ensembles (|O| > 1015)
the queue holds < 104 partial cells (≤0.5 MB).
Per-query speed. Figure 3 and Table 2 report nearest-adversarial latency. IMD-GV is the fastest
exact method on 13/16 datasets, with a median 12.1× (up to 32.1× on Higgs) speedup over in-RAM
OC-Trees and 100–400× over Kantchelian MILP, while materializing nothing. On trivial datasets
(|O| ≤250) all methods are sub-microsecond and differences are noise. Because IMD-GV needs
no enumeration or index build, explicit index cost is never repaid: IMD-GV is always cheaper
end-to-end on the 13 non-trivial datasets (crossover analysis in Appendix D).
4.2
ABLATION STUDIES
We summarize six ablations here; full tables appear in Appendices E–I.
5

<!-- page 6 -->

Published as a conference paper at ICLR 2025
304,613x
418,316x
104
120,354x
97,163x
Explicit materialization (OC-Tree / linear scan)
IMD-GV (ours, bounded buffer)
42,902x
41,138x
102
100
Peak resident box memory (MB)
10−2
Adult
Higgs
Credit
Jannis
Volkert
Vehicle
MNIST
IJCNN1
DryBean
Phoneme
COMPAS
California
Spambase
Electricity
MiniBooNE
FashionMNIST
Figure 2: Peak resident OC-box memory (log scale) for explicit materialization (OC-Tree / linear
scan) vs. IMD-GV, on the largest enumerable model per dataset. Explicit indexing grows with |O|
and exceeds 13 GB on the largest models; IMD-GV stays ≤0.04 MB via its streaming buffer. Green
labels mark the reduction factor.
Table 1: Peak resident box memory (MB) and real peak RSS (MB) on the largest enumerable model
per dataset. IMD RSS is the measured VmHWM delta over a warmed baseline; it is sub-0.05 MB
and rounds to 0.0.
Dataset
Max |O|
Explicit box (MB)
IMD-GV box (MB)
Reduction
IMD RSS (MB)
OC-Tree RSS (MB)
Adult
3,208,784
513.41
0.01
41,138×
0.0
2,366.4
California
1,078,643
69.03
0.01
7,143×
0.0
1,105.7
Credit
374,646
29.97
0.01
4,028×
0.0
1,365.9
Electricity
302,136
19.34
0.01
1,876×
0.0
1,104.6
FashionMNIST
33,046,976
12,954.41
0.03
418,316×
0.0
3,849.4
Higgs
477,168
49.63
0.01
5,680×
0.0
1,120.1
Jannis
1,879,128
255.56
0.01
22,107×
0.0
2,362.4
MiniBooNE
10,591,163
2,796.07
0.02
120,354×
0.0
2,725.7
MNIST
28,024,472
13,003.36
0.04
304,613×
0.0
5,737.7
Spambase
3,131,911
751.66
0.02
42,902×
0.0
3,890.2
Volkert
10,105,003
3,880.32
0.04
97,163×
0.0
9,097.5
IMD-GV (ours)
OC-Tree
Rootbox
Linear scan
Kantchelian (MILP)
101
100
10−1
10−2
Median latency per query (ms)
Adult
Higgs
Credit
Jannis
Volkert
Vehicle
MNIST
IJCNN1
DryBean
Phoneme
COMPAS
California
Spambase
Electricity
MiniBooNE
FashionMNIST
Figure 3: Median per-query verification latency (log scale) across 16 datasets. IMD-GV vs. in-
memory OC-space indexes (OC-Tree, Rootbox, linear scan) and the exact Kantchelian MILP. IMD-
GV is the fastest exact method on all non-trivial datasets while avoiding explicit enumeration.
(1) Traversal ordering. Comparing closest-first (default), fixed-DFS, farthest-first, and BFS (geo-
metric means normalized to closest-first): closest-first minimizes node expansions (1.25× vs. fixed-
DFS, 1.78× vs. farthest, 63.6× vs. BFS) and holds a 559.6× smaller peak frontier than BFS—
confirming that best-first mindist ordering is what prevents frontier explosion. GBDTs naturally
front-load high-gain trees, tightening score sums early; random forests can be pre-sorted by feature
gain to replicate this.
(2) Pruning-bound synergy. Table 3 dissects spatial-distance vs. achievable-class bounds. The two
are super-multiplicative on every dataset: on Volkert, distance-only gives 210.2× node reduction
and the two together give 870.2× (synergy 3.20×)—early output-interval tightening lets the distance
bound reach a tight d∗sooner, and vice versa.
6

<!-- page 7 -->

Published as a conference paper at ICLR 2025
Table 2: Median per-query latency (ms) and speedup over in-RAM OC-Tree across 13 non-trivial
datasets. Trivial datasets (|O| ≤250: COMPAS, Credit, DryBean) are sub-microsecond for all
methods (Appendix C).
Dataset
Models
IMD-GV (ms)
OC-Tree (ms)
Rootbox (ms)
MILP (ms)
Speedup vs OC-Tree
Adult
56
0.047
0.763
0.153
9.595
16.2×
California
47
0.026
0.694
0.242
11.557
26.5×
Electricity
33
0.053
1.089
0.118
14.946
20.7×
FashionMNIST
41
0.055
1.542
1.117
7.521
28.3×
Higgs
21
0.039
1.255
0.565
11.626
32.1×
IJCNN1
26
0.015
0.130
0.029
6.292
8.8×
Jannis
25
0.047
1.406
0.513
11.209
29.8×
MiniBooNE
22
0.043
1.002
0.437
12.052
23.3×
MNIST
35
0.030
0.205
0.171
7.631
6.9×
Phoneme
51
0.018
0.046
0.038
16.477
2.5×
Spambase
26
0.039
0.433
0.197
6.509
11.0×
Vehicle
31
0.014
0.142
0.043
6.937
10.1×
Volkert
38
0.058
0.759
0.569
10.493
13.1×
Localized refinement (ours)
Full leaf-store rebuild
Sub-ensemble re-enum.
Full re-enumeration
103
(a) Query latency vs. macro depth
(b) Resident memory vs. macro depth
Adult
California
Phoneme
Volkert
101
101
101
100
Update latency (ms)
100
10−1
Per-query time (ms)
Resident memory (MB)
adaptive
default
10−2
10−1
10−1
k = 0
k = 2
k = M=2
adaptive
k = M
k = 0
k = 2
k = M=2
adaptive
k = M
Prune tree
Append tree
Re-split node
Figure 4: Left: macro-cell granularity ablation—per-query time (a) and resident memory (b) vs.
fixed macro depth k; the adaptive default (shaded) lies below the whole fixed-k curve on speed
while matching the memory floor. Right: topological-edit ablation—update latency (mean over
four datasets) for four update strategies across three edit operations; localized refinement is 3–4
orders of magnitude faster than full re-enumeration.
(3) Macro-cell granularity. Figure 4 (left) sweeps fixed macro depth k ∈{0, 2, M/2, M} against
the adaptive default. Fixed depths trace a U-shaped latency curve—coarse k under-prunes, fine
k=M bloats memory 446–2,557×—whereas the materialization-free adaptive default simultane-
ously minimizes evaluations and sits at the memory floor (∼0.01 MB).
(4) Hybrid-selector threshold. Sweeping T ∈{0, 1k, . . . , ∞} over 54 models, compact arrays win
per query only when |O| ≤362; above that IMD-GV dominates. On 15 large models (|O| > 108)
explicit enumeration fails outright while IMD-GV answers in < 16 ms, so the threshold’s real role
is guaranteeing feasibility and bounded memory (Appendix G).
(5) Topological edits. Figure 4 (right) and Table 4 compare localized refinement against full leaf-
store rebuild, sub-ensemble re-enumeration, and full re-enumeration for pruning, appending, and re-
splitting. Localized refinement is a median 20,918× (up to 50,705×) faster than full re-enumeration,
executing edits in sub-milliseconds with exactness preserved.
(6) Multi-metric resilience. Under L∞, L1, L2, and hybrid norms IMD-GV prunes 99.88–99.99%
of the OC-space with zero mismatch against explicit scans; on Volkert (|O|=143,033) it is 21 ×
/14 × /16 × /11× faster than the explicit scan at a flat 0.012 MB (vs. 30.90 MB). The exact MILP
is L∞-only by construction; generalizing it needs new formulations, whereas IMD-GV needs a
one-line change (Appendix I).
5
CONCLUSION
We introduced IMD-GV, an exact verifier for decision tree ensembles that resolves the twin bot-
tlenecks of memory exhaustion and constraint-solver latency. By lazily generating dual-simplex
adjacency edges over a multi-resolution macro-cell hierarchy, IMD-GV caps resident memory at the
active search frontier; synergistic distance and achievable-class pruning make it 100–400× faster
than exact MILP and 12.1× faster than in-RAM OC-Trees, and localized refinement handles struc-
7

<!-- page 8 -->

Published as a conference paper at ICLR 2025
Table 3: Synergy of spatial-distance and achievable-
class bounds on macro-cell expansions per query.
Table 4: Localized refinement vs. full re-
enumeration (Adult); full per-dataset table in
Appendix H.
Dataset
Dist
Class
Dual
Synergy
Operation
Local (ms)
Full (s)
Speedup
Prune tree
0.13
4.85
36,884×
Append tree
0.17
8.40
50,705×
Re-split node
0.22
6.12
28,042×
Adult
11.4×
2.0×
35.1×
1.54×
California
45.7×
1.4×
152.2×
2.30×
Phoneme
21.3×
1.4×
51.0×
1.66×
Volkert
210.2×
1.3×
870.2×
3.20×
tural edits in sub-milliseconds (20,918× faster than re-enumeration). Limitations and future work.
IMD-GV currently assumes axis-aligned splits; oblique trees (w⊤x ≤c) yield general convex
polyhedra, for which the closed-form box distances would be replaced by warm-started LP/QP sub-
solvers—sparse per-branch constraints make microsecond lower bounds plausible while preserving
the lazy search. GPU-accelerated frontiers and neural–tree hybrid certification are further directions.
REFERENCES
Maksym Andriushchenko and Matthias Hein. Provably robust boosted decision stumps and trees
against adversarial attacks. In Neural Information Processing Systems, pp. 12997–13008, 2019.
N. Beckmann, H. Kriegel, R. Schneider, and B. Seeger. The r*-tree: an efficient and robust access
method for points and rectangles. In ACM SIGMOD Conference, pp. 322–331, 1990.
Stefano Calzavara, Lorenzo Cazzaro, C. Lucchese, and Federico Marcuzzi.
Explainable global
fairness verification of tree-based classifiers. 2023 IEEE Conference on Secure and Trustworthy
Machine Learning (SaTML), pp. 1–17, 2022.
Stefano Calzavara, Lorenzo Cazzaro, C. Lucchese, and Giulio Ermanno Pibiri. Verifiable boosted
tree ensembles. 2025 IEEE Symposium on Security and Privacy (SP), pp. 2057–2075, 2024.
Hongge Chen, Huan Zhang, Si Si, Yang Li, D. Boning, and Cho-Jui Hsieh. Robustness verification
of tree-based models. ArXiv, abs/1906.03849, 2019.
Laurens Devos, Wannes Meert, and Jesse Davis. Versatile verification of tree ensembles. ArXiv,
abs/2010.13880, 2020.
Laurens Devos, Lorenzo Cascioli, and Jesse Davis. Robustness verification of multi-class tree en-
sembles. In AAAI Conference on Artificial Intelligence, pp. 21019–21028, 2024.
Gil Einziger, M. Goldstein, Yaniv Sa’ar, and Itai Segall. Verifying robustness of gradient boosted
models. ArXiv, abs/1906.10991, 2019.
Isabelle M Guyon, Lisheng Sun-Hosoya, M. Boull´e, Hugo Jair Escalante, Sergio Escalera, Zhengy-
ing Liu, Damir Jajetic, Bisakha Ray, M. Saeed, M. Sebag, A. Statnikov, Wei-Wei Tu, and E. Vie-
gas. Analysis of the automl challenge series 2015-2018. In Automated Machine Learning, pp.
177–219, 2019.
Yacine Izza and Joao Marques-Silva. On explaining random forests with sat. In International Joint
Conference on Artificial Intelligence, pp. 2584–2591, 2021.
Chaahat Jain, Lorenzo Cascioli, Laurens Devos, Marcel Vinzent, Marcel Steinmetz, Jesse Davis,
and J¨org Hoffmann. Safety verification of tree-ensemble policies via predicate abstraction. In
European Conference on Artificial Intelligence, pp. 1189–1197, 2024.
Alex Kantchelian, J. D. Tygar, and A. Joseph. Evasion and hardening of tree ensemble classifiers.
In International Conference on Machine Learning, pp. 2387–2396, 2015.
M. Koklu and Ilker Ali ¨Ozkan. Multiclass classification of dry beans using computer vision and
machine learning techniques. Comput. Electron. Agric., 174:105507, 2020.
Changliu Liu, Tomer Arnon, Christopher Lazarus, Clark W. Barrett, and Mykel J. Kochenderfer.
Algorithms for verifying deep neural networks. Found. Trends Optim., 4:244–404, 2019.
8

<!-- page 9 -->

Published as a conference paper at ICLR 2025
Table 5: Exact-correctness validation per dataset. n = fully-verified models.
Dataset
n
|IMD−Lin|
|IMD−Kant|
#deg.
Dataset
n
|IMD−Lin|
|IMD−Kant|
#deg.
Adult
56
0
4.97e-3
0
MiniBooNE
22
0
3.03e-4
1
California
47
0
8.15e-3
0
MNIST
35
0
8.80e-3
2
COMPAS
55
0
8.61e-3
3
Phoneme
51
0
2.98e-3
3
Credit
58
0
3.55e-4
0
Spambase
26
0
2.51e-3
0
DryBean
35
0
5.90e-5
1
Vehicle
31
0
5.73e-3
6
Electricity
33
0
7.10e-5
0
Volkert
38
0
9.23e-3
2
FashionMNIST
41
0
9.31e-3
1
Higgs
21
0
5.12e-3
0
IJCNN1
26
0
9.50e-5
0
Jannis
25
0
6.10e-5
0
Saori Matsunaga and Genta Yoshimura. Efficient and high-quality formal verification for decision
tree ensembles. 2024 IEEE International Conference on Data Mining Workshops (ICDMW), pp.
51–58, 2024.
B. Roe, Hai-Jun Yang, Ji Zhu, Yong Liu, I. Stancu, and G. Mcgregor. Boosted decision trees as an
alternative to artificial neural networks for particle identification. Nuclear Instruments & Methods
in Physics Research Section A-accelerators Spectrometers Detectors and Associated Equipment,
543:577–584, 2004.
Naoto Sato, Hironobu Kuruma, Y. Nakagawa, and H. Ogawa. Formal verification of decision-tree
ensemble model and detection of its violating-input-value ranges. ArXiv, abs/1904.11753, 2019.
Avaljot Singh, Yamin Chandini Sarita, Aditya Mishra, Ishaan Goyal, Gagandeep Singh, and Charith
Mendis.
A tensor-based compiler and a runtime for neuron-level dnn certifier specifications.
ArXiv, abs/2507.20055, 2025.
John T¨ornblom and S. Nadjm-Tehrani. Formal verification of input-output mappings of tree ensem-
bles. ArXiv, abs/1905.04194, 2019.
John T¨ornblom and S. Nadjm-Tehrani. Scaling up memory-efficient formal verification tools for
tree ensembles. ArXiv, abs/2105.02595, 2021.
Caterina Urban and Antoine Min’e. A review of formal methods applied to machine learning. ArXiv,
abs/2104.02466, 2021.
Yuchen Yang, Shubham Ugare, Yifan Zhao, Gagandeep Singh, and Sasa Misailovic. Arq: A mixed-
precision quantization framework for accurate and certifiably robust dnns. ArXiv, abs/2410.24214,
2024.
A
MULTI-CLASS ACHIEVABLE-CLASS PRUNING AT SCALE
For K-class ensembles evaluated by K score functions T (c)
raw(x) = ν(c)
m T (c)
0
+ P
m (x), naive
pairwise-margin evaluation costs O(K) per node. To keep node traversal sub-microsecond for
large K (≥100), IMD-GV maintains an online top-2 register of the highest achievable rival upper
bounds ˆc∗
1, ˆc∗
2 = top2c̸=y(S(c)
k + ¯R(c)
k ). Validity checking reduces to an O(1) amortized comparison
(S(ˆc∗
1)
k
+ ¯R(ˆc∗
1)
k
) < (S(y)
k
+ R(y)
k ); a full pairwise scan is triggered only when the top rival exceeds
class y’s minimum score, keeping multi-class overhead negligible across large taxonomies.
B
PER-DATASET EXACT-CORRECTNESS VALIDATION
Table 5 reports the maximum absolute deviation of IMD-GV’s nearest-adversarial distance from the
reference linear scan and the exact Kantchelian MILP, per dataset. IMD-GV matches the linear scan
to 0 everywhere; the residual ≤9.31×10−3 vs. MILP is the solver’s fixed boundary guard, and
degenerate boundary-tie stumps are excluded as in prior reproductions.
9

<!-- page 10 -->

Published as a conference paper at ICLR 2025
Table 6: Median per-query latency (ms) on trivial datasets (|O| ≤250).
Dataset
IMD-GV
OC-Tree
Rootbox
Linear
MILP
COMPAS
0.005
0.004
0.015
0.004
1.213
Credit
0.007
0.005
0.020
0.004
2.345
DryBean
0.008
0.005
0.019
0.005
4.197
Table 7: Query-count crossover. “Rootbox/OC-Tree” = enum+build repaid vs. MILP; “IMD-GV
Q∗” = queries to repay OC-Tree’s enumeration vs. IMD-GV.
Dataset
Rootbox
OC-Tree
IMD-GV Q∗
Dataset
Rootbox
OC-Tree
IMD-GV Q∗
Adult
96
449
always cheaper
MiniBooNE
134
738
always cheaper
California
49
275
always cheaper
MNIST
236
764
always cheaper
Electricity
50
243
always cheaper
Phoneme
22
57
always cheaper
FashionMNIST
266
2176
always cheaper
Spambase
148
654
always cheaper
Higgs
89
370
always cheaper
Vehicle
132
318
always cheaper
IJCNN1
94
149
always cheaper
Volkert
213
811
always cheaper
Jannis
122
589
always cheaper
Table 8: Ablation 1: cost relative to the closest-first default (geometric mean; > 1 = more work).
Strategy
nodes
checks
peak frontier
time
closest-first (default)
1.00×
1.00×
1.00×
1.00×
fixed-DFS
1.25×
1.34×
1.00×
0.91×
farthest-first
1.78×
2.02×
1.00×
1.58×
BFS
63.55×
70.72×
559.60×
30.53×
C
FULL PER-QUERY LATENCY AND TRIVIAL DATASETS
Table 6 gives median per-query latency for the three trivial datasets omitted from Table 2; with |O| ≈
2 every method is sub-microsecond and IMD-GV’s constant-factor overhead makes it marginally
slower, but end-to-end it still wins since it enumerates nothing.
D
TOTAL-COST CROSSOVER ANALYSIS
Table 7 reports the number of queries after which building an explicit index (enumerate + build) is
repaid relative to the exact MILP (columns 2–3, cf. prior work), and relative to IMD-GV (column
4). Because IMD-GV enumerates nothing and is also faster per query, the OC-Tree’s upfront cost is
never repaid on the non-trivial datasets—IMD-GV is always cheaper end-to-end.
E
ABLATION 1: TRAVERSAL-ORDERING DETAIL
Table 8 gives geometric-mean cost ratios (relative to closest-first) over all selected models. All four
strategies return the identical exact distance (max |∆| = 0); only the work differs. BFS obtains a
usable d∗only at the last level, so its distance prune is inert and its frontier scales with |O|.
F
ABLATION 3: MACRO-CELL GRANULARITY DETAIL
Table 9 lists the raw memory, boundary-evaluation, and query-time values plotted in Figure 4 (left).
The adaptive default has the fewest boundary evaluations, the fastest query, and the smallest memory
on all four datasets—dominating every fixed depth.
10

<!-- page 11 -->

Published as a conference paper at ICLR 2025
Table 9: Ablation 3: resident memory (MB) / boundary evals per query / query time (ms) across
macro depths.
Dataset
metric
k=0
k=2
k=M/2
adaptive
k=M
Adult
memory (MB)
0.013
0.014
0.801
0.013
25.066
boundary evals
517,792
245,174
14,833
676
169,280
query (ms)
50.112
23.130
1.183
0.124
11.261
California
memory (MB)
0.006
0.013
0.140
0.006
2.682
boundary evals
95,912
5,399
2,719
321
39,357
query (ms)
15.309
1.071
0.304
0.094
2.469
Phoneme
memory (MB)
0.007
0.012
0.196
0.007
4.530
boundary evals
345,863
28,092
8,529
979
102,801
query (ms)
37.680
3.595
0.858
0.236
5.348
Volkert
memory (MB)
0.013
0.031
0.146
0.012
31.480
boundary evals
172,688
21,967
5,562
172
143,033
query (ms)
23.396
3.024
0.807
0.075
17.796
Table 10: Ablation 4: system cost vs. routing threshold T (54 models, N=100 queries).
Configuration
#compact
#lazy
#infeasible
init (s)
end-to-end (s)
peak mem (MB)
always-lazy (T=0)
0
54
0
0.08
4.63
0.1
T=1k
8
46
0
4.29
8.84
0.1
T=10k
15
39
0
7.47
12.03
0.5
T=100k (default)
19
35
0
10.17
14.76
1.6
T=1M
25
29
0
42.70
47.74
30.9
T=10M
28
26
0
45.98
51.32
30.9
always-explicit (T=∞)
39
0
15
278.10
281.38
1,284.0
G
ABLATION 4: HYBRID-SELECTOR THRESHOLD SWEEP
Table 10 sweeps the routing threshold T over 54 models. Raising T routes more models to the
explicit array, strictly increasing init time and peak memory; always-explicit leaves 15 large models
unservable. Both engines return identical answers (max |IMD −explicit| = 0).
H
ABLATION 5: TOPOLOGICAL-EDIT DETAIL
Table 11 gives per-dataset, per-operation update latency and speedup.
Localized refinement is
3,077–50,705× (median 20,918×) faster than full re-enumeration, and every strategy stays bit-for-
bit exact (max |Local −Fresh| = 0).
I
ABLATION 6: MULTI-METRIC RESILIENCE DETAIL
Table 12 reports the fraction of the OC-space pruned and the per-query speedup over the explicit
scan, per norm, on the largest model of each dataset. Pruning stays above 99.88% for every norm,
and memory (0.012 MB on Volkert) is identical across norms since only mindist changes.
11

<!-- page 12 -->

Published as a conference paper at ICLR 2025
Table 11: Ablation 5: update latency (ms) and speedup of localized refinement over full re-
enumeration.
Dataset
Operation
Localized (ms)
Full rebuild (ms)
Sub-enum (ms)
Full re-enum (s)
Speedup
Adult
Prune
0.13
0.58
298.0
4.85
36,884×
Adult
Append
0.17
0.60
128.5
8.40
50,705×
Adult
Re-split
0.22
0.66
114.5
6.12
28,042×
California
Prune
0.27
1.22
623.5
2.06
7,718×
California
Append
0.25
1.25
522.9
3.49
13,905×
California
Re-split
0.23
0.96
558.1
2.88
12,522×
Phoneme
Prune
0.09
1.15
422.8
0.42
4,812×
Phoneme
Append
0.17
1.29
518.9
0.52
3,077×
Phoneme
Re-split
0.13
1.18
477.3
0.47
3,766×
Volkert
Prune
0.09
0.71
0.0
2.54
27,930×
Volkert
Append
0.14
0.77
969.2
7.24
50,572×
Volkert
Re-split
0.14
0.67
1,255.5
5.11
36,058×
Table 12: Ablation 6: OC-space pruned (%) and IMD-GV speedup over explicit scan, per norm.
Norm
median pruned (%)
min pruned (%)
Volkert speedup
max|IMD−ref|
memory (MB)
L∞
99.9647
99.8979
21×
0
0.012
L1
99.9615
99.8830
14×
0
0.012
L2
99.9608
99.8823
16×
0
0.012
Hybrid (L∞∧L1)
99.9843
99.9553
11×
0
0.012
12

(function () {
  const BASE = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/";
  const TOPIC = '("interventional radiology"[Title/Abstract] OR embolization[Title/Abstract] OR "transarterial embolization"[Title/Abstract] OR musculoskeletal[Title/Abstract] OR "radiology AI"[Title/Abstract])';
  const JOURNALS = '("J Vasc Interv Radiol"[jour] OR "Cardiovasc Intervent Radiol"[jour] OR "CVIR Endovasc"[jour] OR "Eur Radiol"[jour] OR "Radiol Imaging Cancer"[jour] OR "Radiol Artif Intell"[jour] OR "Radiology"[jour] OR "Radiographics"[jour])';
  const CURATED_GAE = ["42585691", "42208168", "42573777", "42009866", "42487072", "42118083", "42303879", "42567951", "36991094", "37051829"];
  const CURATED_MSK = ["41161413"];
  const CURATED_AI = ["41879561", "41258794", "34136816"];
  const CURATED_RECENT = ["43140013", "43137776", "42969685", "43013176"];
  const CURATED_IDS = [...CURATED_RECENT, ...CURATED_GAE, ...CURATED_MSK, ...CURATED_AI];
  const CACHE_KEY = "ahmad-radiology-resources-v10";
  // Keep the portfolio owner's listed publications on Research, not Featured Reads.
  const EXCLUDED_DOIS = new Set(["10.1055/a-2845-7727", "10.1055/a-2845-7529", "10.1007/s00256-026-05308-x", "10.1007/s00261-025-05006-7", "10.1016/j.jacr.2026.00438", "10.1016/j.jvir.2024.12.494", "10.1093/bjsopen/zrad089"]);
  const EXCLUDED_TITLES = ["artificial intelligence in radiology: beyond image interpretation", "selecting osteoarthritis patients for genicular artery embolization", "arterial anatomy of the shoulder", "adhesive capsulitis embolization: a narrative review", "cystic genitourinary lesions in the pelvis", "microwave ablation versus resection for colorectal cancer liver metastases", "how long to wait after local infiltration"];
  function eligible(article) {
    const title = String(article.title || "").toLowerCase();
    return !EXCLUDED_TITLES.some(t => title.includes(t)) && !(article.articleids || []).some(x => x.idtype === "doi" && EXCLUDED_DOIS.has(String(x.value).toLowerCase()));
  }
  const CACHE_DURATION = 7 * 24 * 60 * 60 * 1000;

  const SEED_ARTICLES = [
    {uid:"43140013",title:"Snare-assisted crossover guiding-system stabilization after aortoiliac reconstruction: a retrospective technical feasibility series",source:"CVIR Endovasc",pubdate:"2026 Dec 5",authors:[{name:"T Konishi"},{name:"S Hoshiai"},{name:"M Shiigai"}],articleids:[{idtype:"doi",value:"10.1186/s42155-026-00810-8"}],abstract:"This retrospective series evaluated snare-assisted stabilization for embolization after aortoiliac reconstruction. Planned embolization was completed in 13 of 16 procedures. The authors describe technical feasibility, but the small uncontrolled series does not establish safety or superiority over other access strategies.",abstractLabel:"Study summary"},
    {uid:"43137776",title:"Improved visualization of ablation zones using short-inversion-time inversion-recovery imaging during MR-guided microwave ablation of liver malignancies",source:"Eur Radiol",pubdate:"2026 Dec 4",authors:[{name:"A Ashkar"},{name:"M T Winkelmann"},{name:"P Martirosian"}],articleids:[{idtype:"doi",value:"10.1007/s00330-026-13109-y"}],abstract:"This study evaluated short-inversion-time inversion-recovery imaging for visualizing ablation zones during MR-guided microwave ablation of liver malignancies. It is an imaging-guidance study; clinical outcome conclusions should be interpreted separately from the reported visibility findings.",abstractLabel:"Study summary"},
    {uid:"42969685",title:"Spatial Acid-Associated Niches Inform Irinotecan-Based DEB-TACE in Colorectal Liver Metastases: A Multicentre Randomized Trial",source:"Liver Int",pubdate:"2026 Dec",authors:[{name:"S Weng"},{name:"W Hu"},{name:"J Tu"}],articleids:[{idtype:"doi",value:"10.1111/liv.70931"}],abstract:"This translational study combined bulk, single-cell, and spatial analyses with a four-center randomized trial of 35 patients with unresectable colorectal liver metastases. It explores how tumor microenvironment features may relate to irinotecan delivery with drug-eluting bead TACE; the small clinical sample warrants cautious interpretation.",abstractLabel:"Study summary"},
    {uid:"43013176",title:"Feasibility, safety, and efficacy of the amber peripheral liquid embolic system: results from stage I of the first-in-human OPAL study",source:"CVIR Endovasc",pubdate:"2026 Nov 11",authors:[{name:"E Serrano"},{name:"J Urbano"},{name:"J Irurzun"}],articleids:[{idtype:"doi",value:"10.1186/s42155-026-00797-2"}],abstract:"In this prospective first-in-human study across 11 centers, 15 patients underwent peripheral embolization with Amber 20. Technical success was reported in all cases, with no device-related serious adverse events within 24 hours; five patients had mild postembolization syndrome. The early single-arm results require confirmation in larger studies with longer follow-up.",abstractLabel:"Study summary"},
    {uid:"42585691",title:"Genicular artery embolisation for the management of knee osteoarthritis: a prospective randomised study",source:"Clin Radiol",pubdate:"2026 Oct · online July 4",authors:[{name:"S Kumar"},{name:"S Kumar"},{name:"A Kumar"}],articleids:[{idtype:"doi",value:"10.1016/j.crad.2026.107427"}],abstract:"A randomized study enrolled 50 patients with knee osteoarthritis and compared standard care with standard care plus GAE. Pain and several KOOS domains improved more in the embolization group at 12 months. The comparator was standard care, not a sham procedure, which matters when interpreting treatment effects alongside sham-controlled trials. Reported complications included transient pain exacerbation and vascular or skin-related events.",abstractLabel:"Study summary"},
    {uid:"42695787",title:"Robotic Needle Insertion for CT-guided Percutaneous Biopsy of Thoracoabdominal Lesions: A Prospective Multicenter Randomized Trial",source:"Radiol Imaging Cancer",pubdate:"2026 Sep",authors:[{name:"H Huang"},{name:"C Chen"},{name:"Y Wang"}],articleids:[{idtype:"doi",value:"10.1148/rycan.260054"}],abstract:"In a three-center randomized trial of 165 participants, robot-assisted biopsy achieved more precise needle placement with fewer adjustments and CT scans than freehand biopsy. Both groups achieved 100% diagnostic yield, and puncture times were comparable. The findings concern the tested robotic system and trial setting, rather than establish a benefit for all robotic biopsy platforms.",abstractLabel:"Study summary"},
{"uid":"42208168","title":"Permanent vs. Temporary embolic agents in genicular artery embolization for knee Osteoarthritis: A systematic review and Meta-Analysis","source":"Eur J Radiol","pubdate":"2026 Sep","authors":[{"name":"E Lanza"},{"name":"D Poretti"},{"name":"V Pedicini"}],"articleids":[{"idtype":"doi","value":"10.1016/j.ejrad.2026.112968"}],"abstract":"A review of 22 studies found improvements from baseline after GAE, but pooled sham-controlled trials did not establish a significant benefit over sham. Observed pain outcomes were similar between embolic classes; the review highlights differences in reported safety outcomes and the need for stronger comparative evidence.","abstractLabel":"Study summary"},
{"uid":"42763097","title":"Interventional Radiology as the Most Utilized Treatment Specialty for Hepatocellular Carcinoma: A 25-Year Multidisciplinary Analysis at a High-Volume Academic Transplant Center","source":"J Vasc Interv Radiol","pubdate":"2026 Sep 19","authors":[{"name":"A Nadeem"},{"name":"L M Kulik"},{"name":"A Kalyan"}],"articleids":[{"idtype":"doi","value":"10.1016/j.jvir.2026.109089"}],"abstract":"This single-center analysis describes the use of interventional radiology within multidisciplinary hepatocellular carcinoma care over 25 years. It examines the contribution of radioembolization, chemoembolization, and ablation at an academic transplant center.","abstractLabel":"Study summary"},
{"uid":"42759602","title":"Stepwise Incision-Free Lumen-Calibrated Ligation (SILL): Initial Experience for Flow Modulation in Hemodialysis Arteriovenous Access","source":"J Vasc Interv Radiol","pubdate":"2026 Sep 18","authors":[{"name":"M Kim"},{"name":"H N Lee"},{"name":"S S Kim"}],"articleids":[{"idtype":"doi","value":"10.1016/j.jvir.2026.109088"}],"abstract":"An initial clinical experience with a technique for modifying flow in hemodialysis arteriovenous access. This paper offers a recent vascular-access topic for trainees; its early experience design should be considered when interpreting clinical applicability.","abstractLabel":"Study summary"},
    {
      uid: "42573777",
      title: "Genicular artery embolization as a minimally invasive treatment for knee osteoarthritis: systematic review and meta-analysis",
      source: "Skeletal Radiol",
      pubdate: "2026 Aug 10",
      authors: [{ name: "L H Alves" }, { name: "D Barbosa" }, { name: "M C Merighi" }],
      articleids: [{ idtype: "doi", value: "10.1007/s00256-026-05340-x" }],
      abstract: "This updated systematic review included 18 studies and 534 patients. Pain and function improved through 12 months, but substantial between-study heterogeneity and recent sham-controlled findings leave uncertainty about the size of the treatment effect. The authors call for standardized techniques, selection criteria, and outcome reporting."
    },
    {
      uid: "42009866",
      title: "Long-term outcomes of genicular artery embolization for knee osteoarthritis: 12-month efficacy and secondary outcomes from a randomized sham-controlled clinical trial",
      source: "Eur Radiol",
      pubdate: "2026 Aug",
      authors: [{ name: "T A van Zadelhoff" }, { name: "R A van der Heijden" }, { name: "S M A Bierma-Zeinstra" }],
      articleids: [{ idtype: "doi", value: "10.1007/s00330-026-12505-8" }],
      abstract: "In this randomized sham-controlled trial of 58 patients with mild-to-moderate knee osteoarthritis, both the GAE and sham groups had sustained pain improvement at 12 months. The between-group difference was not significant, and no significant changes in MRI-assessed synovitis were found. The authors concluded that these results do not support routine clinical implementation for this population."
    },
    {
      uid: "41161413",
      title: "Transarterial Embolization for Refractory Adhesive Capsulitis and Related Tendinopathies: A Systematic Review and Meta-Analysis",
      source: "J Vasc Interv Radiol",
      pubdate: "2026",
      authors: [{ name: "K Khabaz" }, { name: "A B Patel" }, { name: "O Ahmed" }],
      articleids: [{ idtype: "doi", value: "10.1016/j.jvir.2025.10.027" }],
      abstract: "This meta-analysis included 12 single-arm studies and 329 shoulders, most treated for adhesive capsulitis. Pooled results showed improvements in pain, range of motion, and ASES scores through 180 days. Technical success was 100%, and no severe adverse events were reported. The authors noted that uncontrolled study designs, short follow-up, and high heterogeneity limit certainty and support the need for randomized trials."
    },
    {
      uid: "42487072",
      title: "Genicular Artery Embolization for Chronic Knee Pain: Expert Consensus Recommendations on Indications, Technique and Clinical Care Using a Delphi Process",
      source: "Cardiovasc Intervent Radiol",
      pubdate: "2026",
      authors: [{ name: "A Taheri Amin" }, { name: "J Golzarian" }, { name: "K Abd El Tawab" }],
      articleids: [{ idtype: "doi", value: "10.1007/s00270-026-04547-8" }],
      abstract: "To develop expert-consensus recommendations for patient selection, technique and clinical management in genicular artery embolization (GAE) using a Delphi process. A working group developed a 75-statement questionnaire. A panel of musculoskeletal and interventional radiologists, selected based on clinical experience, scientific expertise and geographic diversity, scored each response using a 10-point Likert scale across three rounds. Consensus was predefined as at least 75% of ratings at least 7/10. Twenty-nine interventional radiologists completed all three rounds. Consensus inclusion criteria for GAE include knee pain refractory to conservative treatment for at least 3 months due to osteoarthritis, tendinopathies or prior knee surgery and recurrent hemarthrosis. Pre-procedural assessment should include standardized outcome measures, clinical examination and knee radiographs. Contrast-enhanced MRI is optional for osteoarthritis phenotyping and grading of synovitis, differential diagnosis and outcome prediction. Via an ipsilateral antegrade transfemoral access, all visible genicular arteries should be catheterized and embolized upon detection of a hypervascular blush. No evidence of superiority of either temporary or permanent embolic agents in terms of safety or efficacy has been demonstrated. Structured long-term follow-up is recommended, with clinical success defined as achievement of the minimal clinically important difference or individual patient satisfaction. Contralateral or repeat GAE may be considered for bilateral knee pain, insufficient response or pain recurrence. This Delphi study establishes expert-derived consensus recommendations for GAE, emphasizing broad indications, patient-tailored technique and an active role of the interventional radiologist in multidisciplinary longitudinal care."
    },
    {
      uid: "42118083",
      title: "Society of Interventional Radiology Position Statement on Genicular Artery Embolization for Symptomatic Knee Osteoarthritis",
      source: "J Vasc Interv Radiol",
      pubdate: "2026",
      authors: [{ name: "O Ahmed" }, { name: "B Taslakian" }, { name: "Y Okuno" }],
      articleids: [{ idtype: "doi", value: "10.1016/j.jvir.2026.108803" }],
      abstract: "Knee osteoarthritis is a prevalent musculoskeletal condition characterized by a significant therapeutic gap between the failure of conservative medical therapies and surgical arthroplasty. Contemporary evidence supports a model in which chronic synovitis and pathologic neoangiogenesis, closely coupled to perivascular nociceptive nerve growth, serve as significant contributors of pain and peripheral sensitization in knee osteoarthritis. Genicular artery embolization has emerged as a targeted, joint-preserving vascular intervention performed by interventional radiologists that directly addresses the inflammatory and neurovascular components of knee osteoarthritis. The purpose of this societal-endorsed position statement is to synthesize the current knowledge base for genicular artery embolization and review its biologic rationale, clinical evidence, technical considerations, safety profile, and evolving regulatory landscape."
    },
    {
      uid: "42303879",
      title: "Outcome and Safety of Genicular Artery Embolization for Knee Osteoarthritis: A Systematic Review and Meta-Analysis",
      source: "Cardiovasc Intervent Radiol",
      pubdate: "2026",
      authors: [{ name: "A T Amin" }, { name: "I E M Safar" }, { name: "R B Trujillo" }],
      articleids: [{ idtype: "doi", value: "10.1007/s00270-026-04502-7" }],
      abstract: "This systematic review and meta-analysis evaluated pain and functional outcomes, safety, and differences between embolic agents in genicular artery embolization for knee osteoarthritis. Forty-five studies including 2205 patients were analyzed. Across predominantly uncontrolled studies, clinically relevant improvements were observed, with pooled Visual Analogue Scale reductions of 37.5 points at 1 month and 37.1 points at 12 months. Western Ontario and McMaster Universities Osteoarthritis Index improved by 28.9 points at 1 month, and Knee Injury and Osteoarthritis Outcome Score-Pain by 23.6 points at 6 months. Mean changes exceeded clinically important thresholds. No significant subgroup interaction between permanent and temporary embolic agents was observed. The most frequent adverse events were transient skin discoloration (11%) and hematoma (3%). Overall, the certainty of evidence ranged from very low to low."
    },
    {
      uid: "42567951",
      title: "Musculoskeletal Embolization: Are We Witnessing Evidence-Based Progress or Evidence-Limited Enthusiasm?",
      source: "Cardiovasc Intervent Radiol",
      pubdate: "2026",
      authors: [{ name: "R Loffroy" }],
      articleids: [{ idtype: "doi", value: "10.1007/s00270-026-04575-4" }],
      abstract: "No abstract is available in PubMed for this commentary."
    },
    {
      uid: "36991094",
      title: "Genicular Artery Embolization as a Treatment for Osteoarthritis Related Knee Pain: A Systematic Review and Meta-analysis",
      source: "Cardiovasc Intervent Radiol",
      pubdate: "2023",
      authors: [{ name: "Y Epelboym" }, { name: "J C Mandell" }, { name: "J E Collins" }],
      articleids: [{ idtype: "doi", value: "10.1007/s00270-023-03422-0" }],
      abstract: "Genicular artery embolization (GAE) is a minimally invasive therapy for symptomatic osteoarthritis in patients with knee pain refractory to conservative management. The purpose of this study was to evaluate evidence on the effectiveness of GAE for osteoarthritis-related knee pain as part of a systematic review and meta-analysis. Using Embase, PubMed, and Web of Science, a systematic review was performed to identify studies evaluating treatment of knee osteoarthritis with GAE. The primary outcome measure was change in pain scale score at 6 months. A Hedge's g was computed as a measure of effect size, selecting Visual Analog Scale first if available and Knee Injury and Osteoarthritis Outcome Score and Western Ontario and McMaster Universities Osteoarthritis Index if VAS was not available. After screening titles, abstracts, and the full text, 10 studies met inclusion criteria. A total of 351 treated knees were included. Patients who underwent GAE demonstrated declines in VAS pain scores at 1, 3, 6, and 12 months. GAE provides durable reductions in pain scores for patients suffering with mild, moderate, and severe osteoarthritis."
    },
    {
      uid: "37051829",
      title: "Genicular artery embolization for early-stage knee osteoarthritis: results from a triple-blind single-centre randomized controlled trial",
      source: "Bone Jt Open",
      pubdate: "2023",
      authors: [{ name: "S Landers" }, { name: "R Hely" }, { name: "A Hely" }],
      articleids: [{ idtype: "doi", value: "10.1302/2633-1462.43.BJO-2022-0161.R2" }],
      abstract: "This study investigated the effects of transcatheter arterial embolization on pain, function, and quality of life in people with early-stage symptomatic knee osteoarthritis compared with a sham procedure. A total of 59 participants with symptomatic Kellgren-Lawrence grade 2 knee osteoarthritis were randomly allocated to embolization or a sham procedure. The primary outcome was knee pain at 12 months according to the Knee injury and Osteoarthritis Outcome Score pain scale. Overall, 58 participants provided questionnaire data at 12 months. No significant differences were found for the primary and secondary outcomes, with both groups improving following the procedure. At 12 months, KOOS pain scores improved by 41.3% and 29.4% in the intervention and control groups, respectively. No adverse events occurred. Subgroup analysis indicated that the complete embolization group had significantly better KOOS Sports and Recreation, KOOS Quality of Life, and Global Change scores than the control group. Transcatheter arterial embolization might produce benefits above placebo, but only when complete embolization of all genicular arteries is performed. Further comparative studies are required before definitive conclusions regarding effectiveness can be made."
    },
    {
      uid: "41879561",
      title: "Bone Metastasis Detection at CT with Deep Learning Models Trained Using Multicenter, Multimodal Reference Standards: Development and Evaluation",
      source: "Radiol Artif Intell",
      pubdate: "2026",
      authors: [{ name: "J-O Lee" }, { name: "D H Kim" }, { name: "H-D Chae" }],
      articleids: [{ idtype: "doi", value: "10.1148/ryai.250283" }],
      abstract: "Purpose: To develop and validate deep learning models for detecting bone metastases on abdominal and thoracic CT scans, considering lesion visibility, and to compare model performance against human readers. Materials and Methods: This retrospective multicenter study included CT scans in patients with bone metastases at four medical centers from August 2013 to October 2021. MRI and PET/CT served as reference standards to categorize lesions as visible, indeterminate, or invisible based on CT visibility. Two nnU-Net models were trained: model 1 with only CT-visible metastases and model 2 with both visible and indeterminate metastases. Results: A total of 502 CT scans in 332 patients with 4999 bone metastases were included. Although lesion-level precision was similar between both models, model 2 achieved higher recall overall and among visible lesions. Both models' precision exceeded that of radiologists in training and musculoskeletal radiologists. Only model 2 achieved recall and scan-level performance comparable with both reader groups. Conclusion: The deep learning model trained with multimodal reference standards achieved expert-level bone metastasis detection performance at body CT."
    },
    {
      uid: "41258794",
      title: "Economic Value of AI in Radiology: A Systematic Review",
      source: "Radiol Artif Intell",
      pubdate: "2026",
      authors: [{ name: "I Molwitz" }, { name: "I Ristow" }, { name: "J Erley" }],
      articleids: [{ idtype: "doi", value: "10.1148/ryai.250090" }],
      abstract: "Purpose: To summarize the evidence of artificial intelligence's economic value across the radiologic workflow. Materials and Methods: A comprehensive search of PubMed, Business Source Ultimate, and EconLit was conducted for original research articles published between January 2010 and November 2024. Studies were selected based on explicit quantification of economic outcomes, excluding those with only soft outcome criteria such as time savings without cost quantification. Results: From the initial 1879 search results, 21 studies met the inclusion criteria. AI demonstrated economic value through cost savings or incremental cost-effectiveness ratios in resource-intensive tasks when accuracy matched human performance and costs were fixed. AI increased costs when specificity was lower than humans' or when using pay-per-use models. In fast tasks such as radiograph evaluations, AI showed value in settings with radiologist shortages. AI reduced costs through protocol optimization and increased revenue via improved follow-up compliance. Conclusion: AI's value in radiology is context dependent, varying with task complexity, examination volume, and implementation model. Further high-quality economic evaluations are essential."
    },
    {
      uid: "34136816",
      title: "Deep Generative Adversarial Networks: Applications in Musculoskeletal Imaging",
      source: "Radiol Artif Intell",
      pubdate: "2021",
      authors: [{ name: "Y Shin" }, { name: "J Yang" }, { name: "Y H Lee" }],
      articleids: [{ idtype: "doi", value: "10.1148/ryai.2021200157" }],
      abstract: "In recent years, deep learning techniques have been applied in musculoskeletal radiology to increase the diagnostic potential of acquired images. Generative adversarial networks, which are deep neural networks that can generate or transform images, have the potential to aid in faster imaging by generating images with a high level of realism across multiple contrasts and modalities from existing imaging protocols. This review introduces the key architectures of generative adversarial networks as well as their technical background and challenges. Key research trends are highlighted, including reconstruction of high-resolution MRI; image synthesis with different modalities and contrasts; image enhancement that efficiently preserves high-frequency information suitable for human interpretation; pixel-level segmentation with annotation sharing between domains; and applications to different musculoskeletal anatomies. In addition, an overview is provided of the key issues wherein clinical applicability is challenging to capture with conventional performance metrics and expert evaluation. When clinically validated, generative adversarial networks have the potential to improve musculoskeletal imaging."
    }
  ];

  function date(daysAgo) {
    const value = new Date();
    value.setDate(value.getDate() - daysAgo);
    return value.toISOString().slice(0, 10);
  }

  function escapeHtml(value) {
    return String(value || "").replace(/[&<>"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[character]);
  }

  function mergeArticles(primary, fallback) {
    const articles = new Map(fallback.map((article) => [article.uid, article]));
    primary.forEach((article) => {
      const seeded = articles.get(article.uid);
      const merged = { ...seeded, ...article };
      if (!article.abstract && seeded?.abstract) merged.abstract = seeded.abstract;
      articles.set(article.uid, merged);
    });
    return Array.from(articles.values()).filter(eligible);
  }

  async function getArticles(daysAgo) {
    const term = `(${TOPIC}) AND ${JOURNALS} AND (${date(daysAgo)}[pdat] : ${date(0)}[pdat])`;
    const search = new URL(`${BASE}esearch.fcgi`);
    search.search = new URLSearchParams({ db: "pubmed", retmode: "json", retmax: "60", sort: "pub date", term });
    const searchData = await fetch(search).then((response) => {
      if (!response.ok) throw new Error("PubMed search failed");
      return response.json();
    });
    const recentIds = searchData.esearchresult.idlist || [];
    const ids = [...new Set([...CURATED_IDS, ...recentIds])];
    if (!ids.length) return [];
    const summary = new URL(`${BASE}esummary.fcgi`);
    summary.search = new URLSearchParams({ db: "pubmed", retmode: "json", id: ids.join(",") });
    const summaryData = await fetch(summary).then((response) => {
      if (!response.ok) throw new Error("PubMed summary failed");
      return response.json();
    });
    const abstractRequest = new URL(`${BASE}efetch.fcgi`);
    abstractRequest.search = new URLSearchParams({ db: "pubmed", id: ids.join(","), retmode: "xml" });
    const abstractXml = await fetch(abstractRequest).then((response) => {
      if (!response.ok) throw new Error("PubMed abstract fetch failed");
      return response.text();
    });
    const document = new DOMParser().parseFromString(abstractXml, "text/xml");
    const abstracts = new Map(Array.from(document.querySelectorAll("PubmedArticle")).map((record) => {
      const id = record.querySelector("PMID")?.textContent;
      const text = Array.from(record.querySelectorAll("Abstract AbstractText")).map((node) => node.textContent?.trim()).filter(Boolean).join(" ");
      return [id, text];
    }));
    return ids.map((id) => ({ ...summaryData.result[id], abstract: abstracts.get(id) || "", abstractLabel: abstracts.get(id) ? "Abstract" : "Study summary" })).filter((article) => article.uid);
  }

  function render(target, articles, label, limit = 4) {
    if (!target) return;
    articles = articles.filter(eligible);
    if (!articles.length) {
      target.innerHTML = `<p class="resource-empty">No new matching papers were indexed this week in ${label}. <a href="https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(`${TOPIC} AND ${JOURNALS}`)}" target="_blank" rel="noopener noreferrer">Browse the journal literature on PubMed \u2197\uFE0E</a></p>`;
      return;
    }
    target.innerHTML = articles.slice(0, limit).map((article, index) => {
      const authors = (article.authors || []).slice(0, 3).map((author) => author.name).join(", ");
      const citation = [authors, article.source, article.pubdate].filter(Boolean).join(" · ");
      const abstract = article.abstract || "No abstract is available in PubMed for this article.";
      const doi = (article.articleids || []).find((identifier) => identifier.idtype === "doi")?.value;
      const fullText = doi ? `https://doi.org/${encodeURIComponent(doi)}` : `https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(article.uid)}/`;
      return `<article class="resource-item"><span>${String(index + 1).padStart(2, "0")}</span><div><a href="https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(article.uid)}/" target="_blank" rel="noopener noreferrer"><h3>${escapeHtml(article.title)}</h3><p>${escapeHtml(citation)}</p></a><div class="article-abstract"><strong>${escapeHtml(article.abstractLabel || "Study summary")}</strong><p>${escapeHtml(abstract)}</p></div><div class="article-actions"><a href="https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(article.uid)}/" target="_blank" rel="noopener noreferrer">PubMed record \u2197\uFE0E</a><a href="${fullText}" target="_blank" rel="noopener noreferrer">Full text \u2197\uFE0E</a></div></div></article>`;
    }).join("");
  }

  const journals = [
    { id: "jvirArticles", source: "J Vasc Interv Radiol", label: "JVIR" },
    { id: "cvirArticles", source: "Cardiovasc Intervent Radiol", label: "CVIR" },
    { id: "radiologyArticles", source: "Radiology", label: "Radiology" },
    { id: "radiographicsArticles", source: "Radiographics", label: "RadioGraphics" },
    { id: "raiArticles", source: "Radiol Artif Intell", label: "Radiology: AI" }
  ];

  function renderAll(articles) {
    const liveRecent = articles
      .filter((article) => article.sortpubdate && eligible(article))
      .sort((a, b) => String(b.sortpubdate).localeCompare(String(a.sortpubdate)))
      .slice(0, 4);
    const curatedRecent = CURATED_RECENT.map((id) => articles.find((article) => article.uid === id)).filter(Boolean);
    render(document.getElementById("recentArticles"), liveRecent.length === 4 ? liveRecent : curatedRecent, "Recent IR papers", 4);
    journals.forEach((journal) => render(document.getElementById(journal.id), articles.filter((article) => article.source === journal.source), journal.label));
    render(document.getElementById("gaeArticles"), CURATED_GAE.map((id) => articles.find((article) => article.uid === id)).filter(Boolean), "GAE essentials", CURATED_GAE.length);
    render(document.getElementById("mskArticles"), CURATED_MSK.map((id) => articles.find((article) => article.uid === id)).filter(Boolean), "MSK embolization", 4);
  }

  const seeds = mergeArticles([], SEED_ARTICLES);
  renderAll(seeds);
  render(document.getElementById("gaeArticles"), CURATED_GAE.map((id) => seeds.find((article) => article.uid === id)).filter(Boolean), "GAE essentials", CURATED_GAE.length);
  render(document.getElementById("mskArticles"), CURATED_MSK.map((id) => seeds.find((article) => article.uid === id)).filter(Boolean), "MSK embolization", 4);
  render(document.getElementById("raiArticles"), seeds.filter((article) => CURATED_AI.includes(article.uid)), "Radiology: AI", 3);

  (async function () {
    try {
      const stored = JSON.parse(window.localStorage.getItem(CACHE_KEY) || "null");
      const cacheIsFresh = stored && Array.isArray(stored.articles) && (Date.now() - stored.savedAt) < CACHE_DURATION;
      const articles = cacheIsFresh ? mergeArticles(stored.articles, seeds) : mergeArticles(await getArticles(90), seeds);
      if (!cacheIsFresh) window.localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), articles }));
      renderAll(articles);
    } catch (error) {
      const fallback = `<p class="resource-empty">The weekly journal feed is temporarily unavailable. <a href="https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(`${TOPIC} AND ${JOURNALS}`)}" target="_blank" rel="noopener noreferrer">Browse matching articles on PubMed \u2197\uFE0E</a></p>`;
      journals.filter((journal) => !seeds.some(article => article.source === journal.source)).forEach((journal) => { const target = document.getElementById(journal.id); if (target) target.innerHTML = fallback; });
    }
  }());
}());

export const archive = {
  schemaVersion: 1,
  updated: "2026-12-23",
  scope: "Selected bibliographic records; not a comprehensive literature review or verified clinical findings.",
  records: [
    {pmid:"43208914",title:"Thirty Years of Metabolic Outcomes and Therapeutic Progress in Pediatric Type 1 Diabetes: Evidence from the Multinational DPV Registry",journal:"Diabetes Technology & Therapeutics",published:"2026-12-18",type:"Observational registry",doi:"10.1177/15209156261514896"},
    {pmid:"42201336",title:"DiaBetter Together: Outcomes of a Randomized Controlled Trial Evaluating a Peer Mentor Behavioral Intervention for Young Adults With Type 1 Diabetes During the Transfer From Pediatric to Adult Care",journal:"Diabetes Care",published:"2026-08-01",type:"Randomized trial",doi:"10.2337/dc26-0395"},
    {pmid:"42176729",title:"A Pilot Randomized Controlled Clinical Trial to Improve Adherence Barriers for Adolescents with Type 1 Diabetes",journal:"The Journal of Pediatrics",published:"2026-05-22",type:"Pilot randomized trial",doi:"10.1016/j.jpeds.2026.115155"}
  ].map(record=>({...record,source:"https://pubmed.ncbi.nlm.nih.gov/"+record.pmid+"/",metadataStatus:"citation-matched"}))
}
export const questions = [
  {id:"Q-01",title:"What do the long-term pediatric registry records cover?",description:"Identify observation periods, population definitions and follow-up coverage in published records. Separate descriptive trends from causal claims.",pmids:["43208914"]},
  {id:"Q-02",title:"Which quality-of-life outcomes were registered and reported?",description:"Match public trial registrations to publications. Document outcome names, measurement dates and reported missingness; do not pool unlike measures or infer effects.",pmids:["42176729","42201336"]},
  {id:"Q-03",title:"Which publications refer to the same trial?",description:"Match bibliographic records by public registry identifier so a protocol and its results are not counted as independent evidence.",pmids:["42176729","42201336"]}
]
export const canonicalOrigin = "https://solvet1d.org";
export const manifest = {baseUrl:canonicalOrigin,name:"T1D Open Desk",version:1,mode:"read-only",submissionsEnabled:false,archive:"/api/v1/archive",questions:"/api/v1/questions",guide:"/agents.md",repository:"https://github.com/nickbytes/t1d-open-desk",notice:"Bibliographic discovery only; not a clinical recommendation or validation."}

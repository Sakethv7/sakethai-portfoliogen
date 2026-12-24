export type EmploymentType = 'Full-time' | 'Contract' | 'Part-time';
export type ExperienceEvidenceStatus = 'Production / enterprise';

export interface ExperienceItem {
  id: string;
  company: string;
  title: string;
  employmentType: EmploymentType;
  period: string;
  location: string;
  workMode: 'On-site' | 'Remote';
  current?: boolean;
  // Not on the résumé: listed only in the LinkedIn-style full history.
  linkedinOnly?: boolean;
  summary: string;
  highlights: string[];
  aiHighlights?: string[]; // when present, highlights show as data work and these as AI work
  caseStudy?: { slug: string; title: string; plain: string; summary: string; evidenceStatus: ExperienceEvidenceStatus };
}

export const experiences: ExperienceItem[] = [
  {
    id: 'johnson-johnson', company: 'Johnson & Johnson', title: 'Data Scientist', employmentType: 'Contract',
    period: 'Feb 2025 – Present', location: 'New Brunswick, New Jersey', workMode: 'On-site', current: true,
    caseStudy: {
      slug: 'enterprise-ai-quality', title: 'Enterprise AI quality systems',
      plain: 'I work on an assistant about 140,000 employees can use. Fixes that came out of my analysis raised self-service resolution by 10 percentage points.',
      summary: 'Schema-validated pipelines, LLM evaluation, trace-level observability, and lineage-aware failure triage across interaction and downstream support-intake outcomes.',
      evidenceStatus: 'Production / enterprise',
    },
    summary: 'I look after the evaluation, analytics and reporting for an enterprise RAG assistant, and I have built parts of the assistant itself.',
    highlights: [
      'I own evaluation, analytics, reporting and observability for the assistant, which about 140,000 employees can use.',
      'I built the AWS ETL that takes data from DynamoDB to the KPIs in Power BI, and partnered on the AWS Glue incremental loads.',
      'Right now I am building a pipeline that brings system metrics into Delta Lake on Databricks.',
      'I designed the Power BI semantic model, KPIs and dashboards, with role-based filtering so people see what applies to them.',
      'I documented data lineage, PII classification and retention, and I track content governance metrics.',
      'I linked assistant sessions to ServiceNow cases and support channels, so we can see what people did after an answer.',
    ],
    aiHighlights: [
      'Built two-stage retrieval. It looks at curated articles first, and searches more widely by cosine similarity if the user asks to regenerate.',
      'Built the conversation memory, which covers the current session and past live-agent chats.',
      'Worked on loading content into the vector database, and on role-based filtering and ranking.',
      'Helped build the APIs that connect the assistant to the ServiceNow live-agent interface.',
      'Worked on an agentic AI proof of concept for procurement contracts.',
      'Built a three-layer LLM-as-a-judge pipeline on AWS Bedrock (Llama 3.3), plus regression tests against ground truth.',
      'I trace the team\'s LangChain RAG flow in Arize Phoenix, run daily evaluations, and have red-teamed the assistant.',
    ],
  },
  {
    id: 'idwteam', company: 'iDwTeam LLC', title: 'Data Science Engineer', employmentType: 'Full-time',
    period: 'Nov 2024 – Feb 2025', location: 'Alpharetta, Georgia', workMode: 'Remote', linkedinOnly: true,
    summary: 'I explored how NLP and semantic similarity could group recurring HR questions, then modeled the results for operational dashboards.',
    highlights: [
      'Built an HR operations analytics prototype using synthetic and proxy data to simulate enterprise workflows.',
      'Applied TF-IDF, topic modeling, and semantic similarity to recurring patterns in unstructured query logs.',
      'Modeled downstream analytics data in Databricks and built Tableau views for ticket, hierarchy, and workflow metrics.',
    ],
  },
  {
    id: 'hp', company: 'Hewlett Packard Inc.', title: 'Data Science Engineer', employmentType: 'Contract',
    period: 'Jul 2024 – Nov 2024', location: 'Spring, Texas', workMode: 'On-site',
    summary: 'I turned HP AI PC telemetry into reports that engineering teams could actually use.',
    highlights: [
      'Built telemetry reports on AI and silicon use, power and heat, presence and ambient sensors, and OS and boot performance.',
      'Built the pipelines behind them: S3, PySpark on AWS EMR, Redshift and Power BI, scheduled with Airflow.',
      'Did a lot of the PySpark development and tuning in Databricks, which cut processing time by about 25%.',
      'Used Snowflake to stage stakeholder telemetry data and to replace device tracking that had lived in Excel.',
    ],
  },
  {
    id: 'asu', company: 'Arizona State University', title: 'Data Science Graduate Assistant', employmentType: 'Part-time',
    period: 'Feb 2023 – May 2024', location: 'Tempe, Arizona', workMode: 'On-site', linkedinOnly: true,
    summary: 'I applied NLP to student feedback and engagement data to surface patterns for educational research and review.',
    highlights: [
      'Researched transformer models and semantic-similarity methods for identifying at-risk students.',
      'Built Python sentiment-analysis workflows using BERT and RoBERTa on course feedback and evaluations.',
      'Created Tableau dashboards for student engagement and performance trends and collaborated with faculty on applied research.',
    ],
  },
  {
    id: 'ecrent', company: 'ECrent Worldwide Company', title: 'Machine Learning Engineer', employmentType: 'Full-time',
    period: 'Jul 2021 – Jun 2022', location: 'Bengaluru, Karnataka, India', workMode: 'Remote',
    summary: 'I built recommendations for a property marketplace, so people could find listings that suited them.',
    highlights: [
      'Built a content-based recommender with fine-tuned Word2Vec embeddings and a Flask backend.',
      'Built models for price and booking likelihood, and a chatbot with RASA NLU.',
    ],
  },
];

export const resumeExperiences = experiences.filter((item) => !item.linkedinOnly);

export const education = [
  { title: 'MS Information Technology (Data Science)', detail: 'Arizona State University · GPA 4.0', period: 'Aug 2022 – May 2024' },
  { title: 'Anthropic courses', detail: 'Claude Code in Action, Claude 101, AI Fluency Framework, Building with Claude API, Agent Skills and Subagents', period: 'Certifications' },
  { title: 'Agentic AI, 5-course specialization', detail: 'Andrew Ng, DeepLearning.AI', period: 'Certification' },
];

export const skillGroups = [
  { label: 'Agents', items: 'Multi-agent orchestration, MCP, tool calling, agent memory, LangChain, LangGraph (in my own projects), Anthropic SDK, Claude Code' },
  { label: 'LLM and RAG', items: 'Two-stage retrieval, vector search with Qdrant, embeddings, context engineering, AWS Bedrock' },
  { label: 'Evaluation', items: 'LLM-as-a-judge, regression testing, red teaming, Arize Phoenix' },
  { label: 'Data', items: 'Python, SQL, PySpark, Databricks, Delta Lake, Airflow, AWS, Snowflake, Power BI' },
  { label: 'ML', items: 'Scikit-learn, PyTorch, TensorFlow, Hugging Face Transformers, recommender systems' },
];

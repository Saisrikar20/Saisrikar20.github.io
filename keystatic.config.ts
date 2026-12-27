import { config, fields, collection, singleton } from '@keystatic/core';
import { PROJECT_CATEGORIES } from './src/lib/site';

const text = (label: string, description?: string) => fields.text({ label, description });
const long = (label: string, description?: string) => fields.text({ label, description, multiline: true });
const list = (label: string, item: string, description?: string) =>
  fields.array(fields.text({ label: item }), { label, description, itemLabel: (p) => p.value });

const picture = (label: string) => ({
  file: fields.image({ label, directory: 'public/images/projects', publicPath: '/images/projects/' }),
  alt: text('What the picture shows', 'Read aloud to people who cannot see it.'),
  caption: text('Caption'),
});

const snippet = () =>
  fields.object(
    { title: text('What it shows'), file: text('File name'), url: text('Link to the lines on GitHub'), code: long('Code') },
    { label: 'Code (optional)', description: 'Public code only.' }
  );

export default config({
  storage:
    process.env.NODE_ENV === 'production' && process.env.KEYSTATIC_GITHUB_CLIENT_ID
      ? {
          kind: 'github',
          repo: 'Saisrikar20/Saisrikar20.github.io',
        }
      : {
          kind: 'local',
        },
  collections: {
    // 1. Blog Posts Collection
    posts: collection({
      label: 'Blog Posts',
      slugField: 'title',
      path: 'content/posts/*',
      format: { contentField: 'content' },
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        publishedAt: fields.date({
          label: 'Published Date',
          defaultValue: { kind: 'today' },
        }),
        summary: fields.text({
          label: 'Summary / Excerpt',
          multiline: true,
        }),
        category: fields.select({
          label: 'Category',
          options: [
            { label: 'Machine Learning', value: 'machine-learning' },
            { label: 'AI Engineering', value: 'ai-engineering' },
            { label: 'RAG & LLMs', value: 'rag-llms' },
            { label: 'Data Science', value: 'data-science' },
            { label: 'Software Engineering', value: 'software-engineering' },
            { label: 'Linux & Development', value: 'linux-development' },
            { label: 'AI Security & Defense', value: 'ai-security' },
            { label: 'Autonomous Agents', value: 'autonomous-agents' },
            { label: 'Local RAG & LLMs', value: 'local-rag' },
            { label: 'Cybersecurity', value: 'cybersecurity' },
            { label: 'Engineering Insights', value: 'engineering' },
          ],
          defaultValue: 'machine-learning',
        }),
        tags: fields.array(fields.text({ label: 'Tag' }), {
          label: 'Tags',
          itemLabel: (props) => props.value,
        }),
        coverImage: fields.text({
          label: 'Cover Image URL / Path (optional)',
        }),
        content: fields.markdoc({
          label: 'Post Content',
        }),
      },
    }),

    // 2. Projects Collection (Selected Work)
    // Everything the site shows about a project comes from here: the home page, the hero
    // search, the project page, the skills list and the share image. No code is needed to
    // add, hide, reorder or remove one. Empty fields are left out of the page.
    projects: collection({
      label: 'Projects (Selected Work)',
      slugField: 'title',
      path: 'content/projects/*',
      schema: {
        title: fields.slug({
          name: { label: 'Project name' },
          slug: { label: 'Page address', description: 'The page will be at /projects/this-name.' },
        }),
        shortTitle: text('Short name (optional)', 'Used in the hero and the skills list if the full name is long.'),
        hidden: fields.checkbox({
          label: 'Hide from the site',
          description: 'Keeps the project here but takes it off every page.',
        }),
        featured: fields.checkbox({
          label: 'Featured (large, with a drawing or picture)',
          defaultValue: true,
        }),
        order: fields.integer({ label: 'Position (1 is first)', defaultValue: 1 }),

        tagline: text('Type of project', 'A few words, such as "Document AI & local RAG".'),
        kind: text('Two-word label for the hero', 'Such as "document search".'),
        problem: text('The problem, in one line'),
        description: long('Description', 'Two or three sentences. This opens the project page.'),
        searchText: long(
          'Text for the hero search (optional)',
          'One or two plain sentences. The search matches words, so use the ones people would ask with. Uses the description if empty.'
        ),
        categories: fields.multiselect({ label: 'Filter categories', options: PROJECT_CATEGORIES }),
        status: text('Status', 'Only if it can be checked, such as "Open source" or "Live".'),
        role: text('Your role', 'Such as "Solo project" or "Team of three, I built the interface".'),

        challenge: text('Hardest problem, in one line'),
        fix: text('How you solved it, in one line'),
        result: text('Result, in one line', 'If you did not measure it, say so.'),

        techStack: list('Technologies', 'Technology'),
        notMyCode: list(
          'Technologies your own code does not use',
          'Technology',
          'For example a library a teammate used. It stays in the stack but is not counted in your skills.'
        ),
        liveUrl: text('Live demo link (optional)'),
        sourceUrl: text('GitHub link (optional)'),

        picture: fields.object(
          { ...picture('Picture') },
          { label: 'Home page picture (optional)', description: 'A real screenshot works best, about 1600 pixels wide.' }
        ),
        drawing: fields.select({
          label: 'Drawing',
          description:
            'Automatic uses the picture above, or draws the steps below if there is none. The others were each made for one project.',
          options: [
            { label: 'Automatic', value: 'auto' },
            { label: 'None', value: 'none' },
            { label: 'DocMind: two pipelines', value: 'lanes' },
            { label: 'MailShield: vote table', value: 'vote' },
            { label: 'HackMentor: checks', value: 'gates' },
            { label: 'GameLap: memory bars', value: 'memory' },
            { label: 'Voice Emotion: mel filters', value: 'mel' },
            { label: 'ML Pipelines: attempts table', value: 'attempts' },
          ],
          defaultValue: 'auto',
        }),

        caseStudy: fields.object(
          {
            problem: long('What problem does it solve?'),
            why: long('Why did you build it?'),
            architecture: long('What architecture did you choose?'),
            steps: fields.array(fields.object({ name: text('Step (one or two words)'), detail: long('What happens') }), {
              label: 'Steps, in order',
              description: 'Up to five short names look best. They also make the automatic drawing.',
              itemLabel: (p) => p.fields.name.value,
            }),
            screenshot: fields.object({ ...picture('Screenshot') }, { label: 'Screenshot for the project page (optional)' }),
            technologies: fields.array(fields.object({ name: text('Technology'), use: text('What it does here') }), {
              label: 'What each technology does',
              itemLabel: (p) => p.fields.name.value,
            }),
            challenges: fields.array(
              fields.object({
                title: text('Title'),
                challenge: long('What was hard'),
                solution: long('What you did'),
                snippet: snippet(),
              }),
              { label: 'Challenges', itemLabel: (p) => p.fields.title.value }
            ),
            decisions: fields.array(
              fields.object({ title: text('Title'), body: long('What you decided'), cost: long('What it cost'), snippet: snippet() }),
              { label: 'Decisions', itemLabel: (p) => p.fields.title.value }
            ),
            results: fields.object(
              {
                summary: long('Summary'),
                rows: fields.array(
                  fields.object({
                    label: text('What'),
                    value: text('Value', 'Write "Not measured" if there is no number.'),
                    note: text('Note (optional)'),
                  }),
                  { label: 'Results', itemLabel: (p) => `${p.fields.label.value}: ${p.fields.value.value}` }
                ),
                source: text('Where the numbers come from'),
              },
              { label: 'Results' }
            ),
            limits: list('Known limits', 'Limit'),
            role: long('Longer note on your role (optional)'),
            diagram: fields.object(
              {
                nodes: fields.array(
                  fields.object({
                    id: text('Id', 'A short name the lines below can use.'),
                    label: text('Label'),
                    note: text('Note (optional)'),
                    column: fields.integer({ label: 'Column (from 0)', defaultValue: 0 }),
                    row: fields.integer({ label: 'Row (from 0)', defaultValue: 0 }),
                    kind: fields.select({
                      label: 'Kind',
                      options: [
                        { label: 'Plain', value: 'plain' },
                        { label: 'Model', value: 'model' },
                        { label: 'Stored data', value: 'store' },
                        { label: 'Check', value: 'guard' },
                      ],
                      defaultValue: 'plain',
                    }),
                  }),
                  { label: 'Boxes', itemLabel: (p) => p.fields.label.value }
                ),
                edges: fields.array(
                  fields.object({
                    from: text('From (box id)'),
                    to: text('To (box id)'),
                    conditional: fields.checkbox({ label: 'Dashed: only happens sometimes' }),
                  }),
                  { label: 'Lines', itemLabel: (p) => `${p.fields.from.value} to ${p.fields.to.value}` }
                ),
                caption: text('Caption'),
                alt: long('Description for screen readers'),
              },
              { label: 'Architecture diagram (optional)', description: 'Leave empty to show only the steps.' }
            ),
          },
          { label: 'Project page', description: 'Fill in what you have. Empty parts do not show.' }
        ),
      },
    }),

    // 3. Technical Skills Quadrants
    skills: collection({
      label: 'Skills Quadrants',
      slugField: 'category',
      path: 'content/skills/*',
      schema: {
        category: fields.slug({ name: { label: 'Category Name (e.g. Languages, Frameworks, Security, Tools)' } }),
        skills: fields.array(fields.text({ label: 'Skill Name' }), {
          label: 'Skills in this Category',
          itemLabel: (props) => props.value,
        }),
        order: fields.integer({
          label: 'Display Order',
          defaultValue: 1,
        }),
      },
    }),

    // 3b. Experience
    experience: collection({
      label: 'Experience',
      slugField: 'role',
      path: 'content/experience/*',
      schema: {
        role: fields.slug({ name: { label: 'Role' } }),
        organisation: fields.text({ label: 'Organisation' }),
        location: fields.text({ label: 'Location' }),
        period: fields.text({ label: 'Time Period' }),
        summary: fields.text({ label: 'Summary', multiline: true }),
        highlights: fields.array(fields.text({ label: 'Highlight', multiline: true }), {
          label: 'Highlights',
          itemLabel: (props) => props.value,
        }),
        order: fields.integer({ label: 'Display Order', defaultValue: 1 }),
      },
    }),

    // 4. Education & Background
    education: collection({
      label: 'Education & Academics',
      slugField: 'degree',
      path: 'content/education/*',
      schema: {
        degree: fields.slug({ name: { label: 'Degree / Examination' } }),
        institution: fields.text({
          label: 'Institution / Board Name',
        }),
        period: fields.text({
          label: 'Time Period (e.g. 2025 – Present)',
        }),
        score: fields.text({
          label: 'Score / Distinction Badge (e.g. SGPA 8.98 / 10, 100% CS Centum)',
        }),
        description: fields.text({
          label: 'Details / Description',
          multiline: true,
        }),
        order: fields.integer({
          label: 'Display Order',
          defaultValue: 1,
        }),
      },
    }),

    // 5. Certifications & Accreditations
    certifications: collection({
      label: 'Certifications & Credentials',
      slugField: 'title',
      path: 'content/certifications/*',
      schema: {
        title: fields.slug({ name: { label: 'Certificate Title' } }),
        issuer: fields.text({
          label: 'Issuing Organization (e.g. Google / Coursera, IBM)',
        }),
        date: fields.text({
          label: 'Date (e.g. Aug 2025)',
        }),
        description: fields.text({
          label: 'Description / Scope',
          multiline: true,
        }),
        credentialUrl: fields.text({
          label: 'Credential Verification URL (optional)',
        }),
        order: fields.integer({
          label: 'Display Order',
          defaultValue: 1,
        }),
      },
    }),
  },
  singletons: {
    // 6. Contact & Global Settings
    settings: singleton({
      label: 'Contact & Social Links',
      path: 'content/settings',
      schema: {
        name: fields.text({ label: 'Full Name', defaultValue: 'Sai Srikar B' }),
        title: fields.text({
          label: 'Title / Subtitle',
          defaultValue: 'AI & Data Science Student · Cybersecurity Honours',
        }),
        heroEyebrow: fields.text({
          label: 'Hero Eyebrow Text',
          defaultValue: 'AI & Data Science Student',
        }),
        heroHeading: fields.text({
          label: 'Hero Main Heading',
          defaultValue: "Hi, I'm Sai Srikar",
        }),
        heroGoal: fields.text({
          label: 'What you are looking for',
          description: 'One sentence, shown in the hero and the contact section. Leave empty to hide it.',
        }),
        heroSubtitle: fields.text({
          label: 'Hero Subtitle Description',
          multiline: true,
          defaultValue:
            'AI & Data Science undergraduate with a specialization in Cybersecurity, focused on building intelligent and secure systems.',
        }),
        sampleQuestions: list(
          'Sample questions in the hero',
          'Question',
          'A question that matches no project is left out, so check these when you swap projects.'
        ),
        email: fields.text({ label: 'Contact Email', defaultValue: 'saisrikarB@outlook.com' }),
        githubUrl: fields.text({ label: 'GitHub URL', defaultValue: 'https://github.com/Saisrikar20' }),
        linkedinUrl: fields.text({ label: 'LinkedIn URL', defaultValue: 'https://www.linkedin.com/in/sai-srikar-b-54b1b8359/' }),
        xUrl: fields.text({ label: 'X URL', defaultValue: 'https://x.com/saisrikar07' }),
        instagramUrl: fields.text({ label: 'Instagram URL', defaultValue: 'https://www.instagram.com/__saisrikar__/' }),
        credlyUrl: fields.text({ label: 'Credly URL', defaultValue: 'https://www.credly.com/users/sai-srikar-b.8692032b' }),
      },
    }),

    // 7. About Me Singleton
    about: singleton({
      label: 'About Me Section',
      path: 'content/about',
      schema: {
        headline: fields.text({ label: 'Section Title' }),
        paragraphs: fields.array(fields.text({ label: 'Paragraph', multiline: true }), {
          label: 'Paragraphs',
          itemLabel: (props) => props.value,
        }),
        statement: fields.text({ label: 'Personal statement', multiline: true }),
        facts: fields.array(
          fields.object({
            label: fields.text({ label: 'Label' }),
            value: fields.text({ label: 'Value' }),
          }),
          {
            label: 'Profile panel',
            itemLabel: (props) => props.fields.label.value,
          }
        ),
      },
    }),

    // 8. What I'm exploring now
    exploring: singleton({
      label: 'Currently Exploring',
      path: 'content/exploring',
      schema: {
        updated: fields.date({ label: 'Last updated' }),
        topics: fields.array(
          fields.object({
            title: fields.text({ label: 'Topic' }),
            detail: fields.text({ label: 'What I am doing with it', multiline: true }),
            evidenceLabel: fields.text({ label: 'Evidence link text (optional)' }),
            evidenceUrl: fields.text({ label: 'Evidence URL (optional)' }),
          }),
          {
            label: 'Topics',
            itemLabel: (props) => props.fields.title.value,
          }
        ),
      },
    }),
  },
});

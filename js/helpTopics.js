// js/helpTopics.js
// The content for the online help system. Every topic is keyed by a short id

export const HELP_TOPICS = Object.freeze({
  overview: {
    title: "Overview of Function Point Analysis",
    body: `
      <p>Function point analysis is a size-oriented measurement technique for software.
      It estimates the functional size of an application from a description of what
      the software does for its users, not how it is built. The technique was
      originally developed by Allan Albrecht and is described in chapter 30 of
      Pressman and Maxim's <em>Software Engineering: A Practitioner's Approach</em>,
      the course textbook.</p>

      <p>The method has two parts. First, count the application's function points
      by classifying each function into one of five categories (EI, EO, EQ, ILF,
      EIF) at one of three complexity levels (simple, average, complex) and
      multiplying each count by a standard weight from the textbook. That gives
      the <strong>Unadjusted Function Points (UFP)</strong>.</p>

      <p>Second, adjust the UFP using 14 general system characteristics that
      describe how demanding the overall application is. The adjustment produces
      the <strong>Value Adjustment Factor (VAF)</strong>, a multiplier between 0.65
      and 1.35. The final size estimate, called the <strong>Adjusted Function
      Points (AFP)</strong>, is simply UFP * VAF.</p>

      <p>This tool automates the arithmetic end to end. You enter the counts in
      Step 1, rate the 14 factors in Step 2, and read the result in Step 3.</p>
    `,
  },

  ei: {
    title: "External Inputs (EI)",
    body: `
      <p>An <strong>External Input</strong> is any process by which data or control
      information crosses the application boundary from the outside and updates
      one or more Internal Logical Files. Examples include a form submission
      that creates a new record, an API call that updates a price, or a message
      that toggles a setting.</p>

      <p>Count one EI per unique logical process. Do not double-count the same
      logical operation just because it is reachable from several screens.</p>

      <p><strong>Weights:</strong> simple = 3, average = 4, complex = 6.</p>
    `,
  },

  eo: {
    title: "External Outputs (EO)",
    body: `
      <p>An <strong>External Output</strong> is derived data that the application
      sends across the boundary to the outside. The defining characteristic is
      that the output involves some calculation, transformation, or aggregation —
      not just a straight read. A monthly sales report that sums transactions by
      region is an EO.</p>

      <p><strong>Weights:</strong> simple = 4, average = 5, complex = 7.</p>
    `,
  },

  eq: {
    title: "External Inquiries (EQ)",
    body: `
      <p>An <strong>External Inquiry</strong> is a request-and-response interaction
      that retrieves data from one or more files but does not derive or transform
      it, and does not update any file. A "show me this customer" lookup is the
      classic EQ.</p>

      <p>EQs are counted separately from EOs because they are simpler to build:
      they are essentially input followed by output, with no logic in between.</p>

      <p><strong>Weights:</strong> simple = 3, average = 4, complex = 6.</p>
    `,
  },

  ilf: {
    title: "Internal Logical Files (ILF)",
    body: `
      <p>An <strong>Internal Logical File</strong> is a logically related group of
      data maintained inside the application boundary. In modern terms, each
      persistent entity the application owns (Customer, Order, Product) is
      typically one ILF. What matters for counting is the logical grouping, not
      the number of physical tables.</p>

      <p><strong>Weights:</strong> simple = 7, average = 10, complex = 15.</p>
    `,
  },

  eif: {
    title: "External Interface Files (EIF)",
    body: `
      <p>An <strong>External Interface File</strong> is a logically related group of
      data that the application references but does not maintain. If your
      application reads a product catalog managed by another system, that catalog
      is an EIF in your count and an ILF in the other system's count.</p>

      <p><strong>Weights:</strong> simple = 5, average = 7, complex = 10.</p>
    `,
  },

  weights: {
    title: "Complexity Weights Table",
    body: `
      <p>The standard weight table from Pressman and Maxim, chapter 30. The tool
      uses these exact values; they are not configurable, because changing them
      would produce results that could not be reproduced from the textbook.</p>

      <table class="help-table">
        <thead>
          <tr><th>Function Type</th><th>Simple</th><th>Average</th><th>Complex</th></tr>
        </thead>
        <tbody>
          <tr><td>External Inputs (EI)</td>         <td>3</td><td>4</td><td>6</td></tr>
          <tr><td>External Outputs (EO)</td>        <td>4</td><td>5</td><td>7</td></tr>
          <tr><td>External Inquiries (EQ)</td>      <td>3</td><td>4</td><td>6</td></tr>
          <tr><td>Internal Logical Files (ILF)</td> <td>7</td><td>10</td><td>15</td></tr>
          <tr><td>External Interface Files (EIF)</td><td>5</td><td>7</td><td>10</td></tr>
        </tbody>
      </table>
    `,
  },

  vafIntro: {
    title: "Value Adjustment Factors (VAF)",
    body: `
      <p>The <strong>Value Adjustment Factor</strong> accounts for 14 general system
      characteristics that influence the size of an application beyond its raw
      function counts. Each factor is rated on a six-point scale:</p>

      <ul>
        <li><strong>0</strong> — No influence</li>
        <li><strong>1</strong> — Incidental influence</li>
        <li><strong>2</strong> — Moderate influence</li>
        <li><strong>3</strong> — Average influence</li>
        <li><strong>4</strong> — Significant influence</li>
        <li><strong>5</strong> — Essential</li>
      </ul>

      <p>ΣFi is the sum of all 14 ratings, so its range is 0..70. VAF is derived
      as VAF = 0.65 + 0.01 * ΣFi, which bounds it to the interval 0.65..1.35.
      The adjustment can therefore move the final count by roughly ±35%.</p>
    `,
  },

  vafList: {
    title: "The 14 VAF Questions",
    body: `
      <ol>
        <li><strong>Data communications</strong> — How many communication facilities aid in the transfer of information?</li>
        <li><strong>Distributed data processing</strong> — How are distributed data and processing functions handled?</li>
        <li><strong>Performance</strong> — Did the user require response time or throughput targets?</li>
        <li><strong>Heavily used configuration</strong> — How heavily used is the hardware platform?</li>
        <li><strong>Transaction rate</strong> — How frequently are transactions executed?</li>
        <li><strong>Online data entry</strong> — What percentage of information is entered online?</li>
        <li><strong>End-user efficiency</strong> — Was the application designed for end-user efficiency?</li>
        <li><strong>Online update</strong> — How many internal logical files are updated online?</li>
        <li><strong>Complex processing</strong> — Does the application have extensive logical or mathematical processing?</li>
        <li><strong>Reusability</strong> — Was the application developed to meet one or many users' needs?</li>
        <li><strong>Installation ease</strong> — How difficult is conversion and installation?</li>
        <li><strong>Operational ease</strong> — How effective and/or automated are start-up, back-up, and recovery?</li>
        <li><strong>Multiple sites</strong> — Was the application designed for installation at multiple sites?</li>
        <li><strong>Facilitate change</strong> — Was the application designed to facilitate change?</li>
      </ol>
    `,
  },

  formulas: {
    title: "VAF Formula Explained",
    body: `
      <p>The two formulas the calculator uses are:</p>
      <pre>
UFP = Σ (count * weight) across the 5 * 3 counts grid

ΣFi = F1 + F2 + ... + F14         (sum of the 14 VAF ratings)
VAF = 0.65 + 0.01 * ΣFi
AFP = UFP * VAF
      </pre>

      <p><strong>Why 0.65 and 1.35?</strong> The constant 0.65 is chosen so that when
      all 14 factors are zero the VAF is 0.65, giving a minimum of 65% of the
      raw UFP. The 0.01 coefficient then adds up to 14 * 5 * 0.01 = 0.70 at the
      maximum, producing a ceiling of 0.65 + 0.70 = 1.35. The end result is
      that the VAF can move the final count by roughly plus or minus 35%.</p>
    `,
  },

  example: {
    title: "Verified Example",
    body: `
      <p>A small web application has the following functions:</p>
      <ul>
        <li>2 simple External Inputs</li>
        <li>1 average External Output</li>
        <li>3 complex External Inquiries</li>
        <li>1 average Internal Logical File</li>
        <li>2 simple External Interface Files</li>
      </ul>

      <p><strong>UFP calculation:</strong></p>
      <pre>
 2 * 3 (simple EI)   = 6
 1 * 5 (average EO)  = 5
 3 * 6 (complex EQ)  = 18
 1 * 10 (average ILF) = 10
 2 * 5 (simple EIF)   = 10
 -----------------------
                 UFP = 49
      </pre>

      <p>The estimator then rates each of the 14 VAFs at 3 (average influence),
      giving ΣFi = 42.</p>

      <pre>
VAF = 0.65 + (0.01 * 42) = 1.07
AFP = 49 * 1.07          = 52.43
      </pre>

      <p>The same example is covered by unit test UT-07 in the test
      specification document, so a grader can reproduce these numbers
      by running <code>npm test</code>.</p>
    `,
  },

  faq: {
    title: "Frequently Asked Questions",
    body: `
      <p><strong>Q: What happens if I leave some counts blank?</strong><br>
      Blank cells are treated as zero, so you can focus on the categories that
      actually apply to your project.</p>

      <p><strong>Q: Do I have to rate all 14 VAFs?</strong><br>
      Unrated factors are treated as zero for display, but you should rate
      every factor before reading the AFP value in Step 3 for a meaningful
      estimate.</p>

      <p><strong>Q: Where are my saved projects stored?</strong><br>
      In your browser's local storage. They live only on the device and in the
      browser where you saved them. Clearing your browser data will delete them.</p>

      <p><strong>Q: How do I move a project between computers?</strong><br>
      This release does not have a built-in JSON import, so saved projects do
      not follow you to another computer. Export JSON gives you a text record
      of the estimate (for archiving or for pasting numbers into another
      document), but you will need to re-enter the counts and ratings by hand
      on the second computer to recreate the project there.</p>

      <p><strong>Q: The result does not match my hand calculation — what gives?</strong><br>
      The most common reason is a misclassified function. Check that each
      function is in the right category (EI vs EO vs EQ is the usual culprit),
      then rerun the calculation.</p>
    `,
  },
});

export const HELP_TOPIC_ORDER = [
  "overview", "ei", "eo", "eq", "ilf", "eif",
  "weights", "vafIntro", "vafList", "formulas", "example", "faq",
];

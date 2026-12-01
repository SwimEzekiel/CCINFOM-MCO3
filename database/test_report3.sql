/*
    The project coordinator needs to review progress submissions and
    compare planned versus actual cumulative progress.

    Member 3 supplies one row per saved progress submission, showing
    contract and report references, project, contractor, reporting
    interval, submission date, planned and actual cumulative percentages,
    planned difference, and optional remarks.

    Users choose a date basis (reporting period or submission date),
    inclusive date ranges, and optional contract, report reference,
    project, contractor, planned percentage range, and actual percentage
    range.

    Missing submissions must not be represented as zero percentages.
    Only saved progress submissions are included.

    Results are ordered by most recent submission date, then contract
    reference and report reference, with clear no-results feedback.
*/

SELECT
    p.con_no AS Contract_Reference,
    p.rpt_no AS Report_Reference,

    pr.proj_no AS Project_Reference,
    pr.projname AS Project_Name,

    ct.contname AS Contractor,

    p.periodfr AS Reporting_Period_From,
    p.periodto AS Reporting_Period_To,
    p.submitdt AS Submission_Date,

    p.planpct AS Planned_Percentage,
    p.actpct AS Actual_Percentage,

    (p.actpct - p.planpct) AS Planned_Difference,

    p.remarks AS Remarks

FROM progress p

INNER JOIN contracts c
    ON p.con_no = c.con_no

INNER JOIN projects pr
    ON c.proj_no = pr.proj_no

INNER JOIN contractors ct
    ON c.cont_no = ct.cont_no

WHERE
    p.submitdt BETWEEN ? AND ?

    AND (? IS NULL OR p.con_no = ?)
    AND (? IS NULL OR p.rpt_no = ?)
    AND (? IS NULL OR pr.proj_no = ?)
    AND (? IS NULL OR ct.cont_no = ?)

    AND (? IS NULL OR p.planpct >= ?)
    AND (? IS NULL OR p.planpct <= ?)

    AND (? IS NULL OR p.actpct >= ?)
    AND (? IS NULL OR p.actpct <= ?)

ORDER BY
    p.submitdt DESC,
    p.con_no ASC,
    p.rpt_no ASC;

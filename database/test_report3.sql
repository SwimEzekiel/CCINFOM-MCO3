SELECT
    progress.con_no AS contract_no,
    progress.rpt_no AS report_no,
    projects.proj_no AS project_no,
    projects.projname AS project_name,
    contractors.cont_no AS contractor_no,
    contractors.contname AS contractor,
    progress.periodfr AS period_from,
    progress.periodto AS period_to,
    progress.submitdt AS submission_date,
    progress.planpct AS planned_percentage,
    progress.actpct AS actual_percentage,
    (progress.actpct - progress.planpct) AS planned_difference,
    progress.remarks
FROM progress
INNER JOIN contracts
    ON progress.con_no = contracts.con_no
INNER JOIN projects
    ON contracts.proj_no = projects.proj_no
INNER JOIN contractors
    ON contracts.cont_no = contractors.cont_no
ORDER BY
    progress.submitdt DESC,
    progress.con_no ASC,
    progress.rpt_no ASC;

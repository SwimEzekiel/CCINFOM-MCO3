SELECT
    p.con_no AS contract_no,
    p.rpt_no AS report_no,
    con.proj_no AS project_no,
    pr.projname AS project_name,
    con.cont_no AS contractor_no,
    c.contname AS contractor_name,
    p.periodfr AS period_from,
    p.periodto AS period_to,
    p.submitdt AS submission_date,
    p.planpct AS planned_pct,
    p.actpct AS submitted_pct,
    (p.planpct - p.actpct) AS planned_minus_submitted_pts,
    p.remarks
FROM progress p
INNER JOIN contracts con
    ON con.con_no = p.con_no
INNER JOIN projects pr
    ON pr.proj_no = con.proj_no
INNER JOIN contractors c
    ON c.cont_no = con.cont_no
WHERE p.submitdt >= ?
  AND p.submitdt <= ?
  AND p.con_no = COALESCE(NULLIF(?, ''), p.con_no)
  AND con.proj_no = COALESCE(NULLIF(?, ''), con.proj_no)
  AND con.cont_no = COALESCE(NULLIF(?, ''), con.cont_no)
  AND pr.worktype = COALESCE(NULLIF(?, ''), pr.worktype)
  AND (? IS NULL OR (p.planpct - p.actpct) >= ?)
ORDER BY
    p.submitdt DESC,
    p.con_no ASC,
    p.rpt_no ASC;

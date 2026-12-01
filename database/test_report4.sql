SELECT
    i.con_no AS contract_no,
    con.proj_no AS project_no,
    pr.projname AS project_name,
    cor.severity AS severity_code,
    rs.name AS severity_name,
    cor.actstat AS action_state_code,
    rst.name AS action_state_name,
    COUNT(DISTINCT cor.act_no) AS action_count,
    COUNT(DISTINCT ri.insp_no) AS originating_routine_insp_count
FROM corrections cor
INNER JOIN routine_insp ri
    ON ri.act_no = cor.act_no
INNER JOIN inspections i
    ON i.insp_no = ri.insp_no
   AND i.insptype = 'Routine'
INNER JOIN contracts con
    ON con.con_no = i.con_no
INNER JOIN projects pr
    ON pr.proj_no = con.proj_no
LEFT JOIN ref_severity rs
    ON rs.severity_code = cor.severity
LEFT JOIN ref_state rst
    ON rst.state_code = cor.actstat
WHERE i.inspdate >= ?
  AND i.inspdate <= ?
  AND i.con_no = COALESCE(NULLIF(?, ''), i.con_no)
  AND con.proj_no = COALESCE(NULLIF(?, ''), con.proj_no)
  AND cor.severity = COALESCE(NULLIF(?, ''), cor.severity)
  AND cor.actstat = COALESCE(NULLIF(?, ''), cor.actstat)
GROUP BY
    i.con_no,
    con.proj_no,
    pr.projname,
    cor.severity,
    rs.name,
    cor.actstat,
    rst.name
HAVING COUNT(DISTINCT cor.act_no) >= ?
ORDER BY
    action_count DESC,
    i.con_no ASC,
    cor.severity ASC,
    cor.actstat ASC;
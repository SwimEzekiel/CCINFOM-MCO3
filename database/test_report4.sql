/*
	The inspection coordinator needs to review issues arising from
	routine visits during a specified period.
	Member 4 provides one row per contract, severity, and current action state,
	showing contract and project identifiers, project name, action count,
	and distinct originating routine-inspection count. Several issues from
	one routine visit count as separate actions, but one originating visit
	within the displayed group; repeated verification visits must not multiply them.

	Users select inclusive originating-inspection dates and optional contract,
	project, severity, state, and nonnegative minimum action count.
	The date basis is explicit because the action table has no independent
	creation date. Only groups with qualifying actions appear, ordered by
	action count in descending order, then by contract, severity, and state;
	a positive minimum removes smaller groups, and no matches produce a clear
	message. Current states are not reconstructed at period end, and reported
	completion is not counted as verified closure merely because it appears
	in the same report.
*/

/*
	FROM WHICH TABLES
	* corrections cor
	* inspections i
	* routine_insp ri
	* contracts con
	* projects pr
	* ref_severity rs (optional lookup for readable severity name)
	* ref_state rst (optional lookup for readable action state name)

	WHERE i.insptype = 'Routine'
	  AND i.inspdate BETWEEN ? AND ?
	  AND i.con_no = COALESCE(NULLIF(?, ''), i.con_no)
	  AND con.proj_no = COALESCE(NULLIF(?, ''), con.proj_no)
	  AND cor.severity = COALESCE(NULLIF(?, ''), cor.severity)
	  AND cor.actstat = COALESCE(NULLIF(?, ''), cor.actstat)

	GROUP BY i.con_no, con.proj_no, pr.projname, cor.severity, rs.name, cor.actstat, rst.name

	HAVING Action_Count >= ? (nonnegative integer, e.g. 0 or 1)

	ORDER BY Action_Count DESC, Contract_Reference ASC, Severity_Code ASC, Action_State_Code ASC
*/

SELECT
	i.con_no AS Contract_Reference,
	con.proj_no AS Project_Reference,
	pr.projname AS Project_Name,
	cor.severity AS Severity_Code,
	rs.name AS Severity_Name,
	cor.actstat AS Action_State_Code,
	rst.name AS Action_State_Name,
	COUNT(DISTINCT cor.act_no) AS Action_Count,
	COUNT(DISTINCT i.insp_no) AS Originating_Routine_Inspection_Count
FROM corrections cor
INNER JOIN inspections i
	ON i.insp_no = cor.insp_no
	AND i.insptype = 'Routine'
INNER JOIN routine_insp ri
	ON ri.insp_no = i.insp_no
INNER JOIN contracts con
	ON con.con_no = i.con_no
INNER JOIN projects pr
	ON pr.proj_no = con.proj_no
LEFT JOIN ref_severity rs
	ON rs.severity_code = cor.severity
LEFT JOIN ref_state rst
	ON rst.state_code = cor.actstat
WHERE i.inspdate BETWEEN ? AND ?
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
HAVING Action_Count >= ?
ORDER BY
	Action_Count DESC,
	Contract_Reference ASC,
	Severity_Code ASC,
	Action_State_Code ASC;
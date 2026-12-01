import { pool } from '../db.js';

// values = [dateFrom, dateTo, worktype, minAward]
// values = [dateFrom, dateTo, worktype, muncode, minAward]
export async function getReport1({
  dateFrom = '1000-01-01',
  dateTo = '9999-12-31',
  worktype = null,
  muncode = null,
  minAward = 0
} = {}) {
  const values = [
    dateFrom,
    dateTo,
    worktype, worktype,
    muncode, muncode,
    minAward
  ];

  const [rows] = await pool.query(`
    SELECT
        p.proj_no AS Project_Reference,
        p.projname AS Project_Name,
        p.worktype AS Work_Type,
        r.name AS Current_Status,
        FORMAT(p.budget, "N2") AS Current_Budget,

        COUNT(c.con_no) AS Award_Count,
        COUNT(DISTINCT c.cont_no) AS Distinct_Contractors,
        FORMAT(COALESCE(SUM(c.amount), 0.00), "N2") AS Summed_Contract_Amounts

    FROM projects p

    LEFT JOIN contracts c
        ON p.proj_no = c.proj_no
        AND c.awarddt BETWEEN ? AND ?

    JOIN ref_projstat r
        ON r.projstat_code = p.projstat

    WHERE
        (? IS NULL OR p.worktype = ?)
        AND (? IS NULL OR p.muncode = ?)

    GROUP BY
        p.proj_no,
        p.projname,
        p.worktype,
        r.name,
        p.budget

    HAVING Award_Count >= ?

    ORDER BY
        Award_Count DESC,
        Project_Reference ASC
  `, values);

  return rows;
}

// values = [dateFrom, dateTo, cont_no, contname, muncode, minContracts]
export async function getReport2({
  dateFrom = '1000-01-01',
  dateTo = '9999-12-31',
  cont_no = null,
  contname = null,
  muncode = null,
  minContracts = 0
} = {}) {
  const values = [
    dateFrom,
    dateTo,
    cont_no, cont_no,
    contname, contname,
    muncode, muncode,
    minContracts
  ];

  const [rows] = await pool.query(`
    SELECT
        co.cont_no AS Contractor_Reference,
        co.contname AS Current_Name,
        m.mun_name AS Current_Municipality,

        COUNT(cn.con_no) AS Contract_Count,
        COUNT(DISTINCT cn.proj_no) AS Distinct_Project_Count,
        FORMAT(COALESCE(SUM(cn.amount), 0.00), "N2") AS Total_Awarded_Pesos

    FROM contractors co

    JOIN contracts cn
        ON co.cont_no = cn.cont_no

    JOIN municipalities m
        ON co.muncode = m.muncode

    WHERE
        cn.awarddt BETWEEN ? AND ?

        AND (? IS NULL OR co.cont_no = ?)
        AND (? IS NULL OR co.contname = ?)
        AND (? IS NULL OR co.muncode = ?)

    GROUP BY
        co.cont_no,
        co.contname,
        m.mun_name

    HAVING Contract_Count >= ?

    ORDER BY
        Contract_Count DESC,
        Contractor_Reference ASC
  `, values);

  return rows;
}

// values = [dateFrom, dateTo, con_no, rpt_no, proj_no, cont_no,
//           minPlan, maxPlan, minActual, maxActual]

export async function getReport3({
  dateFrom = '1000-01-01',
  dateTo = '9999-12-31',
  con_no = null,
  rpt_no = null,
  proj_no = null,
  cont_no = null,
  minPlan = null,
  maxPlan = null,
  minActual = null,
  maxActual = null
}) {
  const values = [
    dateFrom,
    dateTo,
    con_no, con_no,
    rpt_no, rpt_no,
    proj_no, proj_no,
    cont_no, cont_no,
    minPlan, minPlan,
    maxPlan, maxPlan,
    minActual, minActual,
    maxActual, maxActual
  ];

  const [rows] = await pool.query(`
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

    JOIN contracts c
        ON p.con_no = c.con_no

    JOIN projects pr
        ON c.proj_no = pr.proj_no

    JOIN contractors ct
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
        p.rpt_no ASC
  `, values);

  return rows;
}

// values = [dateFrom, dateTo, con_no, proj_no, severity, actstat, minActions]
// values = [dateFrom, dateTo, con_no, proj_no, severity, actstat, minActions]
export async function getReport4({
  dateFrom = '1000-01-01',
  dateTo = '9999-12-31',
  con_no = null,
  proj_no = null,
  severity = null,
  actstat = null,
  minActions = 0
} = {}) {
  const values = [
    dateFrom,
    dateTo,
    con_no, con_no,
    proj_no, proj_no,
    severity, severity,
    actstat, actstat,
    minActions
  ];

  const [rows] = await pool.query(`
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

    JOIN inspections i
        ON i.insp_no = cor.insp_no
        AND i.insptype = 'Routine'

    JOIN routine_insp ri
        ON ri.insp_no = i.insp_no

    JOIN contracts con
        ON con.con_no = i.con_no

    JOIN projects pr
        ON pr.proj_no = con.proj_no

    LEFT JOIN ref_severity rs
        ON rs.severity_code = cor.severity

    LEFT JOIN ref_state rst
        ON rst.state_code = cor.actstat

    WHERE
        i.inspdate BETWEEN ? AND ?

        AND (? IS NULL OR i.con_no = ?)
        AND (? IS NULL OR con.proj_no = ?)
        AND (? IS NULL OR cor.severity = ?)
        AND (? IS NULL OR cor.actstat = ?)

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
        Action_State_Code ASC
  `, values);

  return rows;
}

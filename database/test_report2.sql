SELECT
    c.cont_no AS contractor_no,
    c.contname AS contractor_name,
    c.muncode AS municipality_code,
    m.mun_name AS municipality_name,
    COUNT(con.con_no) AS contract_count,
    COUNT(DISTINCT con.proj_no) AS distinct_project_count,
    COALESCE(SUM(con.amount), 0.00) AS total_awarded_amount
FROM contractors c
INNER JOIN municipalities m
    ON m.muncode = c.muncode
LEFT JOIN contracts con
    ON con.cont_no = c.cont_no
   AND con.awarddt >= ?
   AND con.awarddt <= ?
WHERE c.regdate <= ?
  AND c.cont_no = COALESCE(NULLIF(?, ''), c.cont_no)
  AND c.contname LIKE COALESCE(NULLIF(CONCAT('%', ?, '%'), '%%'), c.contname)
  AND c.muncode = COALESCE(NULLIF(?, ''), c.muncode)
GROUP BY
    c.cont_no,
    c.contname,
    c.muncode,
    m.mun_name
HAVING COUNT(con.con_no) >= ?
ORDER BY
    contract_count DESC,
    c.cont_no ASC;

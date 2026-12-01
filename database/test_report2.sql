/*
	The contractor-register custodian needs to review organizations
	associated with recorded awards.
	Member 2 supplies one row per contractor registered by the end date,
	showing reference, current name and municipality, contract count,
	distinct project count, and total awarded pesos for the selected period.
	All current contract states contribute, and a contractor appearing in
	several contracts under one project counts that project once.

	Users select inclusive award dates, an optional contractor reference,
	a business name search, a registration municipality, and a nonnegative
	minimum contract count. Zero retains registered contractors with no
	qualifying awards; a positive minimum deliberately removes smaller rows.
	Results are ordered by contract count in descending order and by
	contractor reference, with explanatory empty-result feedback.
	The totals are contract values, not receipts, payments, outstanding
	liabilities, or a verified performance ranking.
*/

/*
	FROM WHICH TABLES
	* contractors c
	* municipalities m
	* contracts con
	* contractors c
	  INNER JOIN municipalities m ON m.muncode = c.muncode
	  LEFT JOIN contracts con ON con.cont_no = c.cont_no
	    AND con.awarddt BETWEEN ? AND ?

	WHERE c.regdate <= ?
	  AND c.cont_no = COALESCE(NULLIF(?, ''), c.cont_no)
	  AND c.contname LIKE COALESCE(NULLIF(CONCAT('%', ?, '%'), '%%'), c.contname)
	  AND c.muncode = COALESCE(NULLIF(?, ''), c.muncode)

	GROUP BY c.cont_no, c.contname, c.muncode, m.mun_name

	HAVING Contract_Count >= ? (nonnegative integer, e.g. 0 or higher)

	ORDER BY Contract_Count DESC, Contractor_Reference ASC
*/

SELECT
	c.cont_no AS Contractor_Reference,
	c.contname AS Contractor_Name,
	c.muncode AS Municipality_Code,
	m.mun_name AS Municipality_Name,
	COUNT(con.con_no) AS Contract_Count,
	COUNT(DISTINCT con.proj_no) AS Distinct_Project_Count,
	COALESCE(SUM(con.amount), 0.00) AS Total_Awarded_Amount
FROM contractors c
INNER JOIN municipalities m
	ON m.muncode = c.muncode
LEFT JOIN contracts con
	ON con.cont_no = c.cont_no
	AND con.awarddt BETWEEN ? AND ?
WHERE c.regdate <= ?
	AND c.cont_no = COALESCE(NULLIF(?, ''), c.cont_no)
	AND c.contname LIKE COALESCE(NULLIF(CONCAT('%', ?, '%'), '%%'), c.contname)
	AND c.muncode = COALESCE(NULLIF(?, ''), c.muncode)
GROUP BY
	c.cont_no,
	c.contname,
	c.muncode,
	m.mun_name
HAVING Contract_Count >= ?
ORDER BY
	Contract_Count DESC,
	Contractor_Reference ASC;

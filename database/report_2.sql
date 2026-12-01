/*
	The contractor-register custodian needs to review organizations 
    associated with recorded awards. 
    Member 2 supplies one row per contractor registered by the end date, 
    showing reference, current name and municipality, contract count, 
    distinct project count, and total awarded pesos for the selected period. 
    All current contract states contribute, and a contractor appearing in 
    several contracts under one project counts that project once. 

	Users select inclusive award dates, an optional contractor reference, 
    a business name search, a registration municipality, and a nonnegative minimum contract count. 
    Zero retains registered contractors with no qualifying awards; 
    a positive minimum deliberately removes smaller rows. 
    Results are ordered by contract count in descending order and 
    by contractor reference, with explanatory empty-result feedback. 
    The totals are contract values, not receipts, payments, 
    outstanding liabilities, or a verified performance ranking.

*/

/*
	FROM WHICH TABLES
    * contracts
    * contractors
    FROM contractors co JOIN contracts cn ON co.cont_no = cn.cont_no
						JOIN municipalities m ON co.muncode = m.muncode
    
    CONDITIONS
    WHERE awarddt BETWEEN ? AND ? -- required filter
    AND co.cont_no = ? -- optional reference
    AND contname = ? -- optional name
    AND muncode = ? -- pwede magsubquery, optional municipality
    HAVING Contract_Count > ? --- must be non-negative
    
    SELECT co.cont_no AS Contractor_Reference, 
		   contname AS Current_Name, 
           mun_name AS Current_Municipality,
           COUNT(cn.con_no) AS Contract_Count,
           COUNT(DISTINCT proj_no) AS Distinct_Project_Count,
           SUM(amount) AS Total_Awarded_Pesos
	
    GROUP BY co.cont_no
    
    ORDER BY Contract_Count DESC, Contractor_Reference;
*/

SELECT co.cont_no AS Contractor_Reference, 
		   contname AS Current_Name, 
           mun_name AS Current_Municipality,
           COUNT(cn.con_no) AS Contract_Count,
           COUNT(DISTINCT proj_no) AS Distinct_Project_Count,
           SUM(amount) AS Total_Awarded_Pesos
FROM contractors co JOIN contracts cn ON co.cont_no = cn.cont_no
					JOIN municipalities m ON co.muncode = m.muncode
WHERE awarddt BETWEEN ? AND ? -- required filter
    AND co.cont_no = ? -- optional reference
    AND contname = ? -- optional name
    AND muncode = ? -- pwede magsubquery, optional municipality
GROUP BY co.cont_no
HAVING Contract_Count > ? -- must be non-negative
ORDER BY Contract_Count DESC, Contractor_Reference;
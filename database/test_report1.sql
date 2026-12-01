/*
	The project coordinator needs to review contract awards while 
    retaining approved projects with no qualifying awards. 
    Member 1 supplies one row per project approved by the selected end date, 
    showing reference, name, work type, current state and budget, 
    award count, distinct contractors, and summed contract amounts 
    awarded in the period. All current contract states contribute, 
    including terminated contracts, because the measure describes
    recorded awards rather than paid or successfully completed work.

	Users choose inclusive award dates and optional project, 
    work type, municipality, and a nonnegative minimum award count. 
    Zero retains projects with zero qualifying awards and zero awarded totals; 
    a positive minimum intentionally excludes them. 
    Results are ordered by award count in descending order and by project reference, 
    with clear no-results feedback. The current budget is displayed once as context, 
    not multiplied by contracts or subtracted to assert a historical balance.
*/

/*
	FROM WHICH TABLES
    * contracts
    * projects
    * projects p LEFT JOIN contracts c ON p.proj_no = c.proj_no
    
    WHERE awarddt BETWEEN ? AND ?
    AND worktype = ?
    AND muncode = (baka pwede magsubquery dito)
    
    SELECT p.proj_no AS Project_Reference, 
		   projname AS Project_Name,
           worktype AS Work_Type, 
           projstat AS Current_Status, 
           budget AS Current_Budget,
           COUNT(c.*) AS Award_Count,
           COUNT(DISTINCT cont_no) AS Distinct_Contractors,
           SUM(c.amount) AS Summed_Contract_Amounts

	HAVING Award_Count > ? (cannot be negative)
    
    ORDER BY Award_Count DESC, Project_Reference
    
    GROUP BY p.proj_no
*/
SELECT  p.proj_no AS Project_Reference, 
		projname AS Project_Name,
		worktype AS Work_Type, 
		projstat AS Current_Status, 
		budget AS Current_Budget, 
        COUNT(c.con_no) AS Award_Count,
		COUNT(DISTINCT cont_no) AS Distinct_Contractors,
		SUM(amount) AS Summed_Contract_Amounts
FROM  projects p LEFT JOIN contracts c ON p.proj_no = c.proj_no
WHERE awarddt BETWEEN "2025-01-01" AND "2026-01-01"
GROUP BY p.proj_no
ORDER BY Award_Count DESC, Project_Reference; -- required
	 -- AND worktype = ? -- optional worktype
-- 		AND muncode = ? -- baka pwede magsubquery dito and optional
-- HAVING Award_Count > ? -- cannot be negative and optional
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
    
    
*/
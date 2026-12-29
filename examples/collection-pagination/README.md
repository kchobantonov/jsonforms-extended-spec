# Collection pagination: recruitment

Twelve applicants demonstrate pages of five or ten. Add reveals the new applicant; deletion clamps the current page. Paging never removes stored applicants.

With five applicants per page, check Applicant 01 on the first page and
Applicant 06 on the second. Return to the first page and verify that Applicant 01
is still checked. Cancel Delete and verify that both applicants and their
checks are retained. Repeat Delete and confirm it. Both applicants should
disappear in one form change, and the remaining applicants should keep their order.

Target contract: renderer implementations may still have gaps. See docs/spec.md §18.21.1.

Switch to Bulgarian to check the translated collection title, column headings, page-size control and previous and next buttons. Their labels should follow the form locale in both the demo and the standalone element.

/* Lesson content. [[word]] = exam keyword, `code` = SQL. In quizzes the first option is always the right one; the page shuffles them. */
const FLOORS = [
  { name: "Rooftop", what: "Speed and big data (W10, W11)", rooms: ["opt", "dw"] },
  { name: "Floor 4", what: "Transactions (W9)", rooms: ["txn", "lock", "rec"] },
  { name: "Floor 3", what: "People and permission (W7, W8)", rooms: ["dba", "acc"] },
  { name: "Floor 2", what: "SQL you write by hand (W4 to W6)", rooms: ["sql", "sp", "trg"] },
  { name: "Floor 1", what: "Design (W1, W2, W6)", rooms: ["erd", "eer", "con"] }
];
const ORDER = ["erd", "eer", "con", "sql", "sp", "trg", "dba", "acc", "txn", "lock", "rec", "opt", "dw"];

const ROOMS = {
erd: {
  t: "Lobby", topic: "ERD, foreign keys and traps", ev: "maybe",
  hook: "A giant ceiling fan blows you down three corridors at once. Behind it, the floor has cracked open and there is no bridge.",
  story: [
    ["M", "Welcome to Hotel Kunci, intern. Kunci means key, so you will carry keys all day. First key: where does the [[foreign key]] go?"],
    ["A", "Anywhere I like?"],
    ["M", "No! One manager heads one department. That's [[1:1]]. Put the FK on the side that is [[mandatory]], so you never get [[NULL]]. Every department must have a manager, so ManagerID goes in Department."],
    ["M", "One lecturer supervises many students, [[1:M]]. The FK goes on the [[many]] side. One box holds one value, so the lecturer row can't hold thirty student IDs."],
    ["A", "Suppliers and products? Many both ways."],
    ["M", "[[M:N]]. Build a [[bridge table]] with both keys inside. And a senior student who advises juniors is [[recursive]]: same table, FK under a new name, AdvisorStudentID."],
    ["A", "Boss, which branch does staff SG37 work at? I followed the sign to Division and now there are two corridors."],
    ["M", "You got blown by the fan. [[Fan trap]]: there is a path, but it is [[ambiguous]]. [[Restructure]] it: Division, then Branch, then Staff."],
    ["A", "And property PA14? It has no staff. The floor just ends here!"],
    ["M", "[[Chasm trap]]: the model suggests a relationship but the [[pathway does not exist]]. Build a new road: [[add a direct relationship]], Branch offers Property."]
  ],
  kj: { title: "Must, many, bridge", lines: [
    ["One to one: key on the must side", "1:1: FK on the mandatory side, to avoid NULLs"],
    ["One to many: key with the many", "1:M: FK in the table on the many side"],
    ["Many to many: build a bridge", "M:N: bridge table holding both FKs"],
    ["Loves itself: same key, new name", "Recursive: FK in the same table with a different name"],
    ["Fan: too many roads, so rearrange", "Fan trap: pathway is ambiguous, so restructure the relationships"],
    ["Chasm: no road at all, so add one", "Chasm trap: pathway does not exist, so add a direct relationship"]
  ], en: "Fan = too many roads. Chasm = no road." },
  sims: ["trap", "fk"],
  quiz: [
    ["A model shows a relationship, but the pathway between certain occurrences is ambiguous. What is it?", ["Fan trap", "Chasm trap", "Recursive relationship", "Partial participation"], "Ambiguous means too many roads, like the blades of a fan."],
    ["How do you fix a chasm trap?", ["Add a direct relationship between the two entities", "Restructure the order of the relationships", "Add a CHECK constraint", "Merge the two entities"], "No road exists, so build one. Restructuring is the fix for a fan trap."],
    ["Every department must have one manager. Some staff manage nothing. Where does the FK go?", ["ManagerID in Department", "DeptID in Staff", "In both tables", "In a bridge table"], "1:1 goes on the mandatory side. In Staff, most rows would be NULL."],
    ["Why avoid NULLs in a foreign key column?", ["They waste storage, complicate queries and give inaccurate counts", "SQL Server never allows NULL in an FK", "They break the primary key", "They cause deadlock"], "An FK may be NULL by default. It is allowed, just troublesome: COUNT(column) skips NULLs."],
    ["After resolving Supplier M:N Product with a bridge, where are the crow's feet (many ends)?", ["Both on the bridge side", "Both on the outer tables", "One on Supplier, one on the bridge", "There are none"], "Each SupplierID and ProductID can appear many times in the bridge."],
    ["A circle plus a crow's foot at the end of a line means…", ["Zero or many (optional)", "One or many (mandatory)", "Exactly one", "Zero or one"], "Circle = zero is allowed. Bar = at least one."]
  ],
  write: ["w-fan", "w-car"]
},
eer: {
  t: "Twin suite", topic: "Supertype and subtype", ev: "sure",
  hook: "Twins in the suite. One pair refuses to share a bed, d for divorced. The other pair overlaps like fried eggs, o for overlap.",
  story: [
    ["M", "This suite belongs to the Staff family. The parent is the [[supertype]] and holds what is [[common]]: name, address."],
    ["A", "And the kids?"],
    ["M", "[[Subtypes]]. They hold what is [[unique]]. Full-timers have EPF. Part-timers have an hourly rate."],
    ["A", "Do the kids get their own ID?"],
    ["M", "No, they [[inherit]] the parent's key. StaffID is both [[PK and FK]] in the child. Same person, same key."],
    ["M", "Now the exam part. Two questions, always. Question one: can the same ID be in [[both]] child tables? No means [[disjoint]], letter d. Yes means [[overlapping]], letter o."],
    ["A", "Question two?"],
    ["M", "Must [[every]] parent ID appear in some child? Yes means [[total]], [[double line]]. No means [[partial]], [[single line]]."],
    ["A", "So a car that is a Sedan or an SUV, never both, and all cars must be one of them…"],
    ["M", "Disjoint and total. Read the words: 'no car can belong to more than one' gives you d. 'All cars must' gives you the double line. 'Some' would mean partial."]
  ],
  kj: { title: "Divide or overlap, all or some", lines: [
    ["d divides, o overlaps", "Disjointness: d = disjoint (at most one subtype), o = overlapping (can be in more than one)"],
    ["Double line: all must. Single line: only some", "Completeness: double line = total (every row must be in a subtype), single line = partial"],
    ["Parent keeps the common, child keeps the special", "Supertype holds common attributes, subtypes hold unique attributes"],
    ["One key, shared by parent and child", "Subtypes inherit the PK, so the child's key is both PK and FK"]
  ], en: "Double line = Duty: every parent row must have a child. Careful: d in the circle is Disjoint, not Double." },
  sims: ["eer"],
  quiz: [
    ["Full-time has S01, S02. Part-time has S02, S03. Parent has S01 to S04. Which pair?", ["Overlapping and partial", "Overlapping and total", "Disjoint and partial", "Disjoint and total"], "S02 is in both, so overlapping. S04 is missing, so partial."],
    ["'No car can belong to more than one category. All cars must belong to one.'", ["Disjoint and total", "Disjoint and partial", "Overlapping and total", "Overlapping and partial"], "'No more than one' = disjoint. 'All must' = total."],
    ["What does a double line from the supertype to the circle mean?", ["Total: every parent row must be in a subtype", "Disjoint", "Overlapping", "Partial"], "The line shows completeness. The letter in the circle shows disjointness."],
    ["In a subtype table, StaffID is…", ["Both the PK and an FK to the supertype", "Only a PK", "Only an FK", "A new number for each subtype"], "The child inherits the parent's key, because it is the same person."],
    ["Finding subtypes by their unique characteristics, going top-down, is called…", ["Specialization", "Generalization", "Normalization", "Aggregation"], "Generalization is bottom-up: find a supertype from common features."],
    ["What is a subtype discriminator?", ["An attribute in the supertype that shows which subtype a row belongs to", "The PK of the subtype", "The letter in the circle", "A trigger that blocks duplicates"], "For example CarType."],
    ["With a partial constraint, when you insert a new parent row you…", ["May stop at the parent table", "Must also insert into a child table", "Must insert into two child tables", "Cannot insert at all"], "Partial = optional. Only total forces you to add a child row."]
  ],
  write: ["w-car", "w-not", "w-eer"]
},
con: {
  t: "House rules", topic: "Integrity constraints", ev: "quiz",
  hook: "The chef sings the five rules over breakfast: Really Delicious Eggs, Really Easy.",
  story: [
    ["M", "House rules are pinned on this wall. Five of them. The chef remembers them by breakfast: Really Delicious Eggs, Really Easy."],
    ["A", "So Really is…"],
    ["M", "[[Required data]]: a value must be there. `NOT NULL`."],
    ["M", "Delicious is [[domain]]: only legal values. `CHECK (gender IN ('M','F'))`. Eggs is [[entity integrity]]: no two eggs are the same egg. The [[primary key]] is unique and never NULL."],
    ["A", "There's a second Really. Won't I mix them up?"],
    ["M", "Required comes first. The second one relates two tables: [[referential integrity]]. A non-null FK must match a parent PK. And Easy is [[enterprise]] rules, the business rules. Those need [[triggers]], because CHECK can't look at other tables."],
    ["A", "What if the boss resigns? The parent row is deleted, and I'm the child."],
    ["M", "Four choices. [[NO ACTION]]: refuse, he can't leave while you're here. [[CASCADE]]: you go with him. [[SET NULL]]: you stay with no boss. [[SET DEFAULT]]: you report to head office."]
  ],
  kj: { title: "Really Delicious Eggs, Really Easy", lines: [
    ["Really: Required", "Required data: NOT NULL"],
    ["Delicious: Domain", "Domain: CHECK, only legal values"],
    ["Eggs: Entity", "Entity integrity: PRIMARY KEY, unique and never NULL"],
    ["Really again: Referential", "Referential integrity: FOREIGN KEY must match a parent PK"],
    ["Easy: Enterprise", "Enterprise (business rules): triggers"],
    ["Parent deleted? No Cats Nap Daily", "NO ACTION, CASCADE, SET NULL, SET DEFAULT"]
  ], en: "The four actions: No Cats Nap Daily = NO ACTION, CASCADE, NULL, DEFAULT." },
  sims: ["ref"],
  quiz: [
    ["'A staff member manages at most 100 properties.' Which tool enforces this?", ["A trigger", "CHECK", "NOT NULL", "UNIQUE"], "It has to count rows in another table. CHECK can't do that."],
    ["Entity integrity means…", ["The primary key is unique and never NULL", "Every FK matches a parent PK", "Values come from a legal set", "Every column has a value"], "Entity = the row itself must be identifiable."],
    ["Which action rejects the delete if child rows still refer to the parent?", ["NO ACTION", "CASCADE", "SET NULL", "SET DEFAULT"], "It is also the default when you write nothing."],
    ["For ON DELETE SET DEFAULT to work, where must the DEFAULT be defined?", ["On the child table's FK column", "On the parent's PK", "On both tables", "Nowhere, SQL picks one"], "The child rows are the ones that get filled with the default."],
    ["When is SET NULL allowed?", ["Only if the FK column allows NULL", "Always", "Only on a primary key", "Only with a trigger"], "NOT NULL plus SET NULL contradict each other."]
  ],
  write: ["w-con"]
},
sql: {
  t: "Order counter", topic: "Query toolkit", ev: "tool",
  hook: "The waiter writes your order starting with SELECT, but the kitchen always starts cooking from FROM.",
  story: [
    ["M", "At this counter you write the order top to bottom, but the kitchen cooks in a different order."],
    ["A", "Meaning?"],
    ["M", "You write SELECT first. The kitchen runs [[FROM]] first, then [[WHERE]], [[GROUP BY]], [[HAVING]], and only then [[SELECT]], DISTINCT and [[ORDER BY]]."],
    ["A", "So that's why I can't put COUNT in WHERE!"],
    ["M", "Exactly. At WHERE there are no groups yet. [[WHERE filters rows]], [[HAVING filters groups]]."],
    ["M", "Next: 'show all staff, including those with no property'. The word 'including' means [[LEFT JOIN]]. And count the child's column, `COUNT(p.propertyNo)`, not `COUNT(*)`."],
    ["A", "Why not star?"],
    ["M", "The staff row still exists, so star counts 1. `COUNT(column)` skips NULL and gives the true [[0]]."],
    ["M", "Last one. Subtotals: [[ROLLUP]] gives each level and a grand total. [[CUBE]] gives every combination."]
  ],
  kj: { title: "Few Workers Go Home Slightly Overtired", lines: [
    ["Few Workers", "FROM (and JOIN), then WHERE filters rows"],
    ["Go Home", "GROUP BY, then HAVING filters groups"],
    ["Slightly Overtired", "SELECT, DISTINCT, ORDER BY run last"],
    ["Even the empty ones? LEFT JOIN", "'Including those with none' means LEFT JOIN + COUNT(child column)"],
    ["ROLLUP climbs the stairs, CUBE tries every pair", "ROLLUP: hierarchical subtotals and grand total. CUBE: every combination"]
  ], en: "That is the run order. You still write SELECT first." },
  sims: ["pars-order", "pars-left"],
  quiz: [
    ["Why is WHERE salary > AVG(salary) illegal?", ["Aggregates aren't allowed in WHERE; use a subquery", "AVG only works on text", "WHERE must come after GROUP BY", "It needs ORDER BY"], "WHERE runs before any grouping. Write WHERE salary > (SELECT AVG(salary) FROM Staff)."],
    ["Show branches with more than 2 properties. Where does COUNT(*) > 2 go?", ["HAVING", "WHERE", "ORDER BY", "FROM"], "It is a condition on a group."],
    ["LEFT JOIN Staff to Property. A staff member has no property. What does COUNT(*) give?", ["1", "0", "NULL", "An error"], "The row itself exists. COUNT(p.propertyNo) gives the 0 you want."],
    ["How do you find clients with no viewing?", ["LEFT JOIN Viewing … WHERE v.clientNo IS NULL", "INNER JOIN Viewing", "WHERE v.clientNo = NULL", "HAVING COUNT(*) > 0"], "NOT EXISTS and NOT IN work too. Never write = NULL."],
    ["Which gives per-hotel subtotals and one grand total, but no category-only totals?", ["GROUP BY ROLLUP (hotel, category)", "GROUP BY CUBE (hotel, category)", "GROUP BY hotel, category", "HAVING"], "CUBE would add the category-only totals as well."]
  ],
  write: ["w-sql"]
},
sp: {
  t: "Kitchen", topic: "Stored procedures", ev: "sure",
  hook: "Three chefs with S on their hats guard the fridge while a runner (P) sprints down an empty road (N).",
  story: [
    ["M", "Kitchen! A [[stored procedure]] is a recipe card kept on the server: a group of SQL statements [[compiled into a single execution plan]]."],
    ["A", "So the waiter just says `EXEC make_nasi_lemak`?"],
    ["M", "Yes, and nothing happens until someone calls it. The exam asks for two advantages. Meet the three S chefs."],
    ["M", "Chef one: [[Share application logic]]. Everyone uses the same recipe, so data changes are consistent. Chef two: [[Shield schema details]]. Waiters never see the fridge. Chef three: [[Security]]. You can be allowed to EXECUTE without any right to the tables."],
    ["A", "And the runner?"],
    ["M", "P for [[Performance]]: the plan is ready on the server. N for [[less Network traffic]]: one EXEC instead of hundreds of statements."],
    ["A", "How do I write one with no compiler? I'll panic."],
    ["M", "Same skeleton every time. Name, parameters, AS, BEGIN. [[IF EXISTS]], do the query. ELSE, PRINT the error. END."],
    ["M", "And OUTPUT is said [[twice]]: once in CREATE, once in EXEC. Like the waiter and the chef both repeating your order."]
  ],
  kj: { title: "Smart Students Study Past Notes", lines: [
    ["Smart: Share the recipe", "Share application logic: every client uses the same procedure, so results are consistent"],
    ["Students: Shield the fridge", "Shield schema details: users never touch the tables"],
    ["Study: Security at the door", "Security: grant EXECUTE without permission on the tables"],
    ["Past: Plan is ready, so it's fast", "Performance: one compiled execution plan on the server"],
    ["Notes: Network stays quiet", "Less network traffic: one EXEC instead of many statements"],
    ["Name it, feed it, begin it; check it, else print it, end it", "Skeleton: name, parameters, AS, BEGIN, IF EXISTS … SELECT, ELSE PRINT, END"],
    ["OUTPUT: say it twice", "OUTPUT is needed in both CREATE PROCEDURE and EXEC"]
  ], en: "SSS-PN: Share, Shield, Security, Performance, Network." },
  sims: ["pars-twin", "pars-out"],
  quiz: [
    ["A user can run a procedure but has no rights on its tables. Which advantage is this?", ["Security", "Performance", "Less network traffic", "Share application logic"], "Grant EXECUTE only."],
    ["Where do you write the keyword OUTPUT?", ["In both CREATE PROCEDURE and EXEC", "Only in CREATE PROCEDURE", "Only in EXEC", "After RETURN"], "Forget it in EXEC and your variable stays NULL."],
    ["What is the difference between a stored procedure and a trigger?", ["A procedure is called with EXEC; a trigger fires automatically", "A trigger is called with EXEC; a procedure fires automatically", "Only triggers can use IF", "Only procedures are stored on the server"], "A procedure can also take parameters. A trigger can't."],
    ["The question gives Guest, Reservation and Room. You need the guest name for a room type. Why join Reservation?", ["It is the bridge holding both GuestID and RoomID", "It stores the room type", "To avoid duplicates", "Every query needs three tables"], "Follow the PK to FK path between the columns you need."],
    ["Which line checks that a branch number is valid?", ["IF EXISTS (SELECT * FROM Branch WHERE branchNo = @branchNo)", "IF @branchNo = Branch", "WHERE EXISTS @branchNo", "CHECK (branchNo)"], "If it doesn't exist, go to ELSE and print a message."],
    ["Why avoid naming your procedure sp_something?", ["sp_ is reserved for system procedures", "It is a syntax error", "It makes it a trigger", "Names can't have underscores"], "For example sp_addlogin and sp_addrole."]
  ],
  write: ["w-spadv", "w-sp1", "w-sp2", "w-spvs"]
},
trg: {
  t: "Sensor corridor", topic: "Triggers", ev: "sure",
  hook: "An executioner chops first and reports to the king later. Beside him, a mahjong auntie snatches your tile before it lands.",
  story: [
    ["M", "Walk. See? The light switched on by itself. Nobody pressed anything. That's a [[trigger]]: it [[fires automatically]] on INSERT, UPDATE or DELETE."],
    ["A", "Can I call it with EXEC?"],
    ["M", "Never. Two guards work here. The [[AFTER]] guard acts first and asks later: the change happens first, then he checks. If it broke a rule, he must [[ROLLBACK]], which is expensive."],
    ["M", "The [[INSTEAD OF]] guard is a mahjong auntie. Snatched! Your DELETE [[never runs]]. Her code runs in its place."],
    ["A", "What for?"],
    ["M", "[[Soft delete]]. Someone deletes a guest, and she sets status to In-active instead. The lecturer said something like this will be in the exam."],
    ["A", "How does she know which guest?"],
    ["M", "Two trays only the trigger can see. [[inserted]] holds the new rows. [[deleted]] holds the old rows. An UPDATE fills both: old in deleted, new in inserted."],
    ["A", "So for soft delete the ID comes from…"],
    ["M", "`WHERE GuestID IN (SELECT GuestID FROM deleted)`. Use IN, because someone may delete five guests at once."]
  ],
  kj: { title: "AFTER acts first, INSTEAD intercepts", lines: [
    ["AFTER: act first, ask later", "AFTER: the change happens first, then the trigger runs; undo with ROLLBACK; tables only"],
    ["INSTEAD: snatched before it lands", "INSTEAD OF: the original statement does not run; works on tables and views; one per action"],
    ["INSERT has only new", "INSERT: only inserted has rows"],
    ["DELETE has only old", "DELETE: only deleted has rows"],
    ["UPDATE has both, new and old", "UPDATE: old rows in deleted, new rows in inserted"],
    ["Stop the delete, change the status, get the ID from deleted", "Soft delete: INSTEAD OF DELETE, UPDATE status, WHERE ID IN (SELECT ID FROM deleted)"]
  ], en: "inserted = in-coming (new). deleted = de-parting (old)." },
  sims: ["trg", "pars-soft", "pars-roll"],
  quiz: [
    ["'If a user attempts to delete a guest, set the status to In-active.' Which trigger?", ["INSTEAD OF DELETE", "AFTER DELETE", "AFTER UPDATE", "INSTEAD OF UPDATE"], "The delete must never happen, so intercept it."],
    ["In an UPDATE trigger, where is the new salary?", ["inserted", "deleted", "updated", "Staff only"], "There is no 'updated' table. An update is a delete plus an insert."],
    ["Which trigger type can be created on a view?", ["INSTEAD OF", "AFTER", "FOR", "Both types"], "AFTER (same as FOR) works on tables only."],
    ["Why is ROLLBACK in an AFTER trigger expensive?", ["The data was already changed and must be changed back", "It locks the whole server", "It deletes the log file", "It recompiles the trigger"], "Act first, ask later: the work was done, now undo it."],
    ["Manager salary must not exceed 30000. The AFTER UPDATE trigger reads which table to check the rule?", ["inserted", "deleted", "sys.triggers", "Staff_backup"], "Check the new version of the rows."],
    ["You delete a client. Which table is empty inside the trigger?", ["inserted", "deleted", "Both", "Neither"], "DELETE has only old: only deleted has rows."],
    ["How many INSTEAD OF triggers for one action on one table?", ["One", "Two", "As many as you like", "None"], "AFTER triggers can be several."]
  ],
  write: ["w-trg1", "w-trg2", "w-trg3"]
},
dba: {
  t: "Two offices", topic: "DA and DBA", ev: "sure",
  hook: "Left office: a town planner with a telescope looking far away. Right office: a plumber with a wrench, wet to the elbows. The extra B is for Boots.",
  story: [
    ["M", "Two doors. Left: [[Data Administrator]]. Right: [[Database Administrator]]."],
    ["A", "Same thing lah. One letter only."],
    ["M", "One letter, one whole exam question. The DA has a telescope. [[Strategic planning]], [[long-term]] goals. She [[sets]] policies and standards, over [[broad]] scope: all company data, even paper files."],
    ["A", "And the one with the wrench?"],
    ["M", "The DBA. Extra B for boots. [[Control and supervision]], [[daily operations]]. He [[enforces]] the policies. [[Narrow]] scope: just the DBMS."],
    ["M", "So the DA is [[managerial]] and [[DBMS independent]]. The DBA is [[technical]] and [[DBMS specific]]."],
    ["A", "Who designs?"],
    ["M", "The DA does [[conceptual and logical]] design. The DBA does [[physical]] design. The planner draws the map, the plumber lays the pipes."],
    ["M", "One more. A database needs three things to succeed, like ordering drinks: Teh, Milo, Coffee. [[Technological]], [[Managerial]], [[Cultural]]."],
    ["A", "Cultural? Got lion dance?"],
    ["M", "People! Departments must share 'their' data, so some resist. [[Unfreeze]], [[transition]], [[refreeze]]."]
  ],
  kj: { title: "DA decides, DBA does", lines: [
    ["DA decides", "DA: strategic planning, sets long-term goals, sets policies and standards"],
    ["Decides big and long", "DA: broad scope, long-term, managerial, DBMS independent"],
    ["DBA does", "DBA: control and supervision, executes plans, enforces policies and standards"],
    ["Does small and daily", "DBA: narrow scope, short-term daily operations, technical, DBMS specific"],
    ["DA draws the map, DBA lays the pipes", "DA: conceptual and logical design. DBA: physical design"],
    ["Teh, Milo, Coffee", "Three aspects: Technological, Managerial, Cultural"]
  ], en: "DA sets, DBA enforces." },
  sims: ["dba"],
  quiz: [
    ["Who is responsible for strategic planning?", ["Data administrator", "Database administrator", "End user", "Systems analyst"], "Telescope, long-term."],
    ["Who provides testing and evaluation for database applications?", ["Database administrator", "Data administrator", "Top management", "The vendor"], "This was in the class quiz."],
    ["Which is NOT part of the technological aspect?", ["Setting goals", "Installing the DBMS", "Configuring the DBMS", "Monitoring performance"], "Setting goals is managerial."],
    ["Physical design is done by…", ["The DBA", "The DA", "Both equally", "Neither"], "The plumber lays the pipes. Conceptual and logical design belong to the DA."],
    ["Which is the correct order of detail, from general to step-by-step?", ["Policies, standards, procedures", "Procedures, standards, policies", "Standards, policies, procedures", "Policies, procedures, standards"], "Policy = direction. Standard = minimum requirement. Procedure = written steps."],
    ["Staff refuse to share 'their' data. Which aspect is this?", ["Cultural", "Technological", "Managerial", "Physical"], "People, roles and resistance."]
  ],
  write: ["w-dba", "w-asp"]
},
acc: {
  t: "Key-card desk", topic: "Security, GRANT and REVOKE", ev: "sure",
  hook: "The guard gives a key card TO you and takes it back FROM you. Some cards have a tail that lets you copy the card for friends.",
  story: [
    ["M", "First the guard checks your face. That's [[authentication]]: are you really you? Then he checks which rooms your card opens. That's [[authorization]]."],
    ["A", "First who you are, then what you may do."],
    ["M", "Access control has three parts: [[users]], [[objects]] and [[privileges]]. The person, the table, the action."],
    ["A", "The exam gives me a table of ticks, right?"],
    ["M", "Yes, the lecturer said it twice. Translate first. Read is [[SELECT]]. Modify is [[UPDATE]]. `GRANT READ` is wrong."],
    ["M", "Then one statement per user. `GRANT SELECT, UPDATE ON Product TO Ali`. You give [[TO]] someone."],
    ["A", "And the Grant row? `GRANT GRANT`?"],
    ["M", "No! Grant ticked means the card has a tail: [[WITH GRANT OPTION]] at the end. He can pass it on."],
    ["A", "Jane has every tick. So `GRANT ALL`!"],
    ["M", "Never write [[GRANT ALL]] in this exam. List all four. Taking everything back is fine: `REVOKE ALL PRIVILEGES ON Product FROM John`. You take back [[FROM]] someone."]
  ],
  kj: { title: "Give TO, take FROM", lines: [
    ["Give TO, take FROM, never GRANT ALL", "GRANT … TO user, REVOKE … FROM user, never GRANT ALL (REVOKE ALL PRIVILEGES is fine)"],
    ["Read is SELECT, Modify is UPDATE", "Read = SELECT, Modify = UPDATE"],
    ["Grant has a tick? Add the tail", "Grant row ticked: add WITH GRANT OPTION at the end"],
    ["First who you are, then what you may do", "Authentication checks identity, authorization gives privileges"],
    ["Who, which thing, what right", "Users, objects, privileges: the three concepts of access control"]
  ], en: "authentiCation = Check who. authoriZation = Zones you can enter." },
  sims: ["grant"],
  quiz: [
    ["Which statement is right for Ali: Read ticked, Modify ticked, Grant ticked?", ["GRANT SELECT, UPDATE ON Product TO Ali WITH GRANT OPTION;", "GRANT READ, MODIFY ON Product TO Ali;", "GRANT SELECT, UPDATE, GRANT ON Product TO Ali;", "GRANT SELECT, UPDATE ON Product FROM Ali;"], "Translate the verbs, use TO, and add the tail."],
    ["Jane has every box ticked. What does the lecturer want?", ["List SELECT, INSERT, UPDATE, DELETE and add WITH GRANT OPTION", "GRANT ALL ON Product TO Jane", "GRANT ALL PRIVILEGES TO Jane", "GRANT * ON Product TO Jane"], "The lecturer said not to write GRANT ALL in the exam."],
    ["Take back Ali's read right.", ["REVOKE SELECT ON Product FROM Ali;", "REVOKE SELECT ON Product TO Ali;", "REVOKE READ ON Product FROM Ali;", "DELETE SELECT FROM Ali;"], "Take FROM. His UPDATE right stays."],
    ["Entering a password is…", ["Authentication", "Authorization", "Auditing", "Encryption"], "It checks who you are."],
    ["How do you let Jones update only the price column?", ["GRANT UPDATE ON Products (price) TO Jones;", "GRANT price ON Products TO Jones;", "GRANT UPDATE ON price TO Jones;", "GRANT UPDATE TO Jones WHERE price;"], "This is the slide's form. Column-level privileges are allowed."],
    ["A list showing, for one table, what each user can do is…", ["Object-based security", "User-based security", "Role-based backup", "Encryption"], "Start from the object = object-based. Start from the person = user-based."]
  ],
  write: ["w-gr1", "w-gr2", "w-sec"]
},
txn: {
  t: "Cashier", topic: "ACID and the three problems", ev: "sure",
  hook: "Three ghosts at the cashier: one paints over your number, one hands you a cheque that gets cancelled, one moves the coins while you count.",
  story: [
    ["M", "Cashier. You transfer RM100 to me. That whole job is one [[transaction]], a [[logical unit of work]]."],
    ["A", "And if the power dies halfway?"],
    ["M", "[[Atomicity]]: all or nothing. The money can't leave you without reaching me, so the debit is undone. [[Consistency]]: our total is the same before and after."],
    ["M", "[[Isolation]]: while it's running, nobody sees half of it. [[Durability]]: once it says successful, even a blackout can't erase it."],
    ["A", "So what are the ghosts?"],
    ["M", "Three, and the lecturer said the exam can be any one of them. Ghost one, the painter. We both read 100. You write 200, I write 90 on top. Yours is gone. [[Lost update]]: a completed update is [[overwritten]]."],
    ["M", "Ghost two, the bouncing cheque. You read 200 before I commit. Then I [[ABORT]]. Your number never existed. [[Uncommitted dependency]]."],
    ["A", "Ghost three moves the coins?"],
    ["M", "You are adding up three drawers. I move 10 from drawer one to drawer three. You counted it twice. [[Inconsistent analysis]]. The clue is a [[SUM]]."],
    ["A", "How do I answer?"],
    ["M", "[[Identify, elaborate, solve]]. Name it, say what happened at each time, then draw the lock table. Every step has marks."]
  ],
  kj: { title: "All, Correct, Invisible, Done", lines: [
    ["A: All or nothing", "Atomicity: indivisible; all operations complete or none do"],
    ["C: Correct before, correct after", "Consistency: from one consistent state to another"],
    ["I: Invisible until finished", "Isolation: partial effects are not visible to other transactions"],
    ["D: Done stays done", "Durability: committed effects are permanent"],
    ["Lost update: painted over", "Lost update: a completed update is overwritten by another transaction"],
    ["Uncommitted dependency: the cheque bounced", "Uncommitted dependency: it read a value before commit, then the other aborted. Clue: ABORT / ROLLBACK"],
    ["Inconsistent analysis: coins moved while you count", "Inconsistent analysis: reads several values while another updates some. Clue: SUM"]
  ], en: "Painted over, bounced back, adding up." },
  sims: ["play", "spot"],
  quiz: [
    ["You see ABORT in one column, and the other transaction already read the value. Which problem?", ["Uncommitted dependency", "Lost update", "Inconsistent analysis", "Deadlock"], "The lecturer's clue: abort or rollback."],
    ["T6 is adding up balx, baly and balz while T5 moves money between them. Which problem?", ["Inconsistent analysis", "Lost update", "Uncommitted dependency", "Phantom delete"], "Adding up while someone moves the coins."],
    ["Another user checks your balance mid-transfer and can't see the half-done debit. Which property?", ["Isolation", "Atomicity", "Consistency", "Durability"], "Invisible until finished."],
    ["The server crashes one second after 'transfer successful', and the transfer is still there. Which property?", ["Durability", "Isolation", "Atomicity", "Consistency"], "Done stays done."],
    ["Which two ACID properties are the recovery manager's job?", ["Atomicity and durability", "Isolation and consistency", "Atomicity and isolation", "Consistency and durability"], "Undo gives atomicity, redo gives durability."],
    ["balx = 100. T1 withdraws 10, T2 deposits 100. The final value is 90. What should it be?", ["190", "200", "110", "100"], "T1 wrote over T2's 200, so T2's deposit was lost."],
    ["Your exam answer for atomicity is just 'all or nothing'. What do you get?", ["About half a mark", "Full marks", "Zero", "A bonus"], "The lecturer said so on 1 Dec. Write a full sentence and an example."]
  ],
  write: ["w-acid", "w-id1", "w-id2", "w-id3"]
},
lock: {
  t: "Lock room", topic: "Locks and 2PL", ev: "sure",
  hook: "One book on the shelf. Ten people can read it together, but when one person takes out a red pen, everybody else waits outside.",
  story: [
    ["M", "This is how we catch the ghosts. Before you touch an item, take a [[lock]]."],
    ["A", "Any lock?"],
    ["M", "[[Shared lock]], the read lock: you can [[read but not update]]. Many people can hold it together, because reads don't conflict."],
    ["M", "[[Exclusive lock]], the write lock: you can [[read and update]], and nobody else can do either. Red pen, one person."],
    ["A", "So S with S is okay, and anything with X must wait."],
    ["M", "Correct. Now [[two-phase locking]]. [[Growing phase]]: collect locks, release none. [[Shrinking phase]]: release locks, take no new ones. Like packing a bag for a flight: once you start unpacking, no more packing."],
    ["A", "Does it fix everything?"],
    ["M", "It guarantees [[serializability]]. It does not prevent [[deadlock]]: two people each holding what the other wants."],
    ["M", "In the exam, draw the table. The writer takes write_lock. The other one asks, and gets [[WAIT]]. Commit and unlock together. And [[never change the BEGIN times]]."]
  ],
  kj: { title: "Grow, then let go", lines: [
    ["S: share and see. X: only me", "Shared: many can read, no update. Exclusive: one can read and update"],
    ["S with S, yes. Any X, wait", "Only S with S is compatible. Anything with X waits"],
    ["Grow, then let go. After one unlock, no new lock", "2PL: growing phase takes locks, shrinking phase releases; after the first unlock, no new locks"],
    ["Lock before you read, the other one waits", "Lock table: write_lock before read; the other transaction's lock request waits"],
    ["Commit and unlock together, move BEGIN never", "Commit/unlock (or abort/unlock) together; never move the given BEGIN times"]
  ], en: "2PL stops the three problems, but not deadlock." },
  sims: ["matrix", "fill"],
  quiz: [
    ["T1 holds a shared lock on X. T2 asks for a shared lock on X. Result?", ["Granted", "Wait", "Deadlock", "T1 is aborted"], "Reads don't conflict."],
    ["T1 holds a shared lock on X. T2 asks for an exclusive lock on X. Result?", ["Wait", "Granted", "T1 loses its lock", "Both become shared"], "Any X, wait. T2 can't write while someone is reading."],
    ["In which phase can a transaction acquire locks but not release any?", ["Growing phase", "Shrinking phase", "Commit phase", "Recovery phase"], "Growing = collecting."],
    ["What does 2PL NOT guarantee?", ["Freedom from deadlock", "Serializability", "Prevention of lost update", "Locks before unlocks"], "Two transactions can still wait for each other forever."],
    ["Which is allowed while holding an exclusive lock?", ["Read and update the item", "Read only", "Update only", "Let others read the item"], "Exclusive gives you both, and gives others nothing."],
    ["In your 2PL answer, A begins at t1 and B begins at t4 in the question. You should…", ["Keep both BEGIN times", "Move B's BEGIN to after A commits", "Move both to t1", "Remove BEGIN"], "The tutorial sheet says you cannot change BEGIN time."],
    ["In the SUM problem, which lock does the summing transaction ask for?", ["read_lock (shared)", "write_lock (exclusive)", "No lock", "Both on every item"], "It only reads. It still has to wait if the other holds a write lock."]
  ],
  write: ["w-lock", "w-sol1", "w-sol2", "w-2pl"]
},
rec: {
  t: "Black-box room", topic: "Recovery and serializability", ev: "maybe",
  hook: "Someone plays a video game in the dark. Power cut! Everything before the last save is safe.",
  story: [
    ["A", "Power cut! Is my work gone?"],
    ["M", "Relax. The [[log file]] is the hotel's diary. It keeps the [[before-image]] and the [[after-image]] of every change."],
    ["M", "After a crash, ask one question: did it commit? Committed but maybe not on disk: [[redo]], for durability. Not committed: [[undo]], for atomicity."],
    ["A", "Redo everything since the hotel opened?"],
    ["M", "No, that's why we have a [[checkpoint]]. It's a save point: all [[buffers are force-written to disk]]. Finished before the save? Nothing to do."],
    ["A", "So: committed after the save, redo. Still running at the crash, undo."],
    ["M", "Perfect. Next, [[serializability]]. Serial means one customer at a time: safe but slow. A [[nonserial schedule]] mixes them. If the result equals some serial order, it's [[serializable]]."],
    ["A", "When does the order matter?"],
    ["M", "Three rules, starred twice in class. Both [[only read]]: no conflict. [[Separate items]]: no conflict. Same item and [[at least one writes]]: order matters."]
  ],
  kj: { title: "Committed REDO, unfinished UNDO", lines: [
    ["Committed? Redo it", "Committed after the checkpoint: redo (roll forward), for durability"],
    ["Unfinished? Undo it", "Still active at the crash: undo (roll back), for atomicity"],
    ["Saved already? Skip it", "Committed before the checkpoint: nothing to do, already on disk"],
    ["Both read? No fight", "Rule 1: both only read, order doesn't matter"],
    ["Different things? No fight", "Rule 2: completely separate items, order doesn't matter"],
    ["Same thing and one writes? Fight", "Rule 3: same item and at least one writes, order matters"]
  ], en: "Backup, Logging, Checkpoint, Recovery manager: the four recovery facilities." },
  sims: ["ckpt"],
  quiz: [
    ["A transaction committed after the last checkpoint, then the system crashed. What now?", ["Redo", "Undo", "Nothing", "Restart from the user"], "Its changes may not have reached the disk."],
    ["A transaction was still running when the system crashed. What now?", ["Undo", "Redo", "Nothing", "Commit it"], "Atomicity: it never finished, so remove its effects."],
    ["What does the before-image in the log file help with?", ["Undo", "Redo", "Locking", "Indexing"], "It holds the old value, so you can put it back."],
    ["T1 reads X and T2 reads X. Does the order matter?", ["No, both only read", "Yes, same item", "Only if T1 commits first", "Only without a checkpoint"], "Both read? No fight."],
    ["T1 writes X and T2 writes Y. Does the order matter?", ["No, the items are separate", "Yes, both write", "Yes, unless locked", "Only in a serial schedule"], "Different things? No fight."],
    ["A nonserial schedule that gives the same result as some serial schedule is…", ["Serializable", "Committed", "Atomic", "Deadlocked"], "Fast like overlapping, safe like one-by-one."],
    ["What happens at a checkpoint?", ["Buffers are force-written to disk and active transactions are recorded", "All transactions are aborted", "The log file is deleted", "All locks become shared"], "Like saving a game."]
  ],
  write: ["w-rec", "w-ser"]
},
opt: {
  t: "Speed room", topic: "Optimisation", ev: "sure",
  hook: "A chef with two knives: one cuts the table sideways, one cuts it top to bottom. Every vertical slice keeps its key on a string.",
  story: [
    ["M", "The report is slow. Normalized tables are tidy, but every report must [[join]] many of them. So sometimes we [[denormalize]]."],
    ["A", "Undo all that 3NF? My lecturer will cry."],
    ["M", "On purpose, and carefully. Eight techniques: one combine, two copies, one repeat, two cuts, two indexes."],
    ["M", "One combine: merge a [[1:1]] pair, like Client and Interview. Two copies: [[duplicate a non-key column]], like the owner's name into PropertyForRent, or [[duplicate an FK]] to skip a table."],
    ["M", "One repeat: [[repeating groups]], telNo1 and telNo2 in the same row. Two cuts: [[horizontal partitioning]] cuts rows. [[Vertical partitioning]] cuts columns, and every slice [[keeps the PK]]."],
    ["A", "And two indexes: [[clustered]] and [[non-clustered]]."],
    ["M", "Clustered is a dictionary: the pages themselves are sorted, so only one. Non-clustered is the index at the back of a textbook: many allowed. No index means a [[full table scan]]."],
    ["A", "What's the catch?"],
    ["M", "Write your friend's number in three notebooks. Fast to find. But when he changes number, you fix three books, or they disagree. [[Faster reads]], but [[slower updates]], extra storage and risk of [[inconsistency]]."]
  ],
  kj: { title: "One, two, one, two, two", lines: [
    ["One: combine", "Combine 1:1 relationships into one table"],
    ["Two: copy", "Duplicate non-key attributes; duplicate FK attributes (in 1:M)"],
    ["One: repeat", "Introduce repeating groups (telNo1, telNo2)"],
    ["Two cuts: across for rows, down for columns", "Horizontal partition splits rows; vertical partition splits columns and keeps the PK in each part"],
    ["Two: indexes", "Clustered index (one per table, rows sorted); non-clustered index (many, with pointers)"],
    ["Fast to read, slow to change, takes space, may disagree", "Fewer joins so faster reads; slower updates; more storage; risk of inconsistency"]
  ], en: "1 + 2 + 1 + 2 + 2 = 8 techniques." },
  sims: ["cut", "tech"],
  quiz: [
    ["How does duplicating a non-key attribute help?", ["It reduces joins", "It reduces redundancy", "It saves storage", "It enforces 3NF"], "Redundancy is the price, not the benefit."],
    ["Partitioning is where tables are combined to reduce joins.", ["False", "True"], "Partitioning splits. You missed this one in the 9 Dec quiz."],
    ["SELECT E.Name, P.* FROM Project P JOIN Employee E … Which column should be duplicated to remove the join?", ["Name in Employee (copied into Project)", "Name in Project", "The project ID", "The employee salary"], "You missed this one too. P.Name is already in Project."],
    ["Both parts keep the Key column, and the other columns are split. What is it?", ["Vertical partitioning", "Horizontal partitioning", "Clustered index", "Repeating groups"], "Cut down for columns, and keep the PK in both parts."],
    ["Configuring the server environment to respond as fast as possible is…", ["DBMS performance tuning", "SQL performance tuning", "Denormalization", "Partitioning"], "SQL tuning is about the query. DBMS tuning is about the server."],
    ["How many clustered indexes can one table have?", ["One", "Two", "Many", "One per column"], "The rows can only be sorted one way."],
    ["With no useful index, the DBMS must do…", ["A full table scan", "A rollback", "A cascade", "A checkpoint"], "It checks every row."],
    ["Which is a disadvantage of denormalization?", ["Updates are slower because each copy must be changed", "Queries need more joins", "It removes all redundancy", "It cannot be used on large tables"], "Slow to change."]
  ],
  write: ["w-den", "w-part", "w-idx"]
},
dw: {
  t: "Rooftop archive", topic: "Data warehouse and OLAP", ev: "quiz",
  hook: "On the roof there is one star, one snowflake whose arms split again, and a whole constellation joined together.",
  story: [
    ["M", "Rooftop archive. Downstairs, the till records every sale. That's [[OLTP]]: T for till. [[Current]], detailed data, changing all day, [[normalized]]."],
    ["A", "And up here?"],
    ["M", "[[OLAP]]: A for analysis. Years of [[historical]] data for managers' [[decision making]]. [[Denormalized]] and [[multidimensional]]."],
    ["A", "Mr Inmon has four words, right? I always forget one."],
    ["M", "SIT Now. [[Subject-oriented]]: about sales or customers, not one app. [[Integrated]]: many sources, cleaned to one format. [[Time-variant]]: 5 to 10 years, every key has time. [[Non-volatile]]: loaded, then almost never changed."],
    ["A", "And if I SIT Now, I remember all four!"],
    ["M", "Even better. Now look up. One [[fact table]] in the middle and [[dimension tables]] one step out: [[star schema]]."],
    ["M", "A dimension that splits again, like Customer then City: [[snowflake]]. Two or more fact tables sharing dimensions: [[fact constellation]]."]
  ],
  kj: { title: "SIT Now", lines: [
    ["S: Subject", "Subject-oriented: organised around subjects such as customer, product, sales"],
    ["I: Integrated", "Integrated: many sources, made consistent"],
    ["T: Time-variant", "Time-variant: historical data over many years"],
    ["N: Non-volatile", "Non-volatile: no operational updates, only loading and reading"],
    ["Star: one step out. Snowflake: splits again. Two facts: constellation", "Star: dimensions one level out. Snowflake: a dimension splits again. Constellation: several fact tables share dimensions"],
    ["T for Till, A for Analysis", "OLTP: daily transactions. OLAP: decision support"]
  ], en: "Star, snowflake, constellation: the more it branches, the more tables you join." },
  sims: ["schema", "olap"],
  quiz: [
    ["Which is NOT a characteristic of data in a warehouse?", ["2-dimensional", "Historical", "Denormalized", "Multidimensional"], "Two-dimensional tables belong to OLTP."],
    ["Hotel prices from five countries are converted to one currency before loading. Which property?", ["Integrated", "Subject-oriented", "Time-variant", "Non-volatile"], "Integrated: many sources, one format."],
    ["Customer dimension links to a separate City table. Which schema?", ["Snowflake", "Star", "Fact constellation", "ERD"], "Snowflake: it splits again."],
    ["Why does a warehouse not need concurrency control?", ["It is non-volatile: data is loaded and read, not updated", "It has only one user", "It uses 2PL already", "It is always small"], "No operational updates means no conflicts."],
    ["What is in the middle of a star schema?", ["The fact table, with measures and dimension keys", "The time dimension", "The biggest dimension", "The log file"], "For example units_sold and dollars_sold."],
    ["What does OLAP stand for?", ["Online analytical processing", "Online application processing", "Offline analytical processing", "Online archive protocol"], "A for analysis."],
    ["The highest-level summary (0-D) of a data cube is the…", ["Apex cuboid", "Base cuboid", "Fact table", "Snowflake"], "Apex = the peak. Base = all the detail."]
  ],
  write: ["w-olap", "w-inmon", "w-star"]
}
};

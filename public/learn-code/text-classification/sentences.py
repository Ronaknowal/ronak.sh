"""Sentences written for this lesson, with the names marked by the guide below.

Guide used for the marks
  PER   a person's name, without titles such as Dr. or minister
  ORG   a company, institution, agency, team or band
  LOC   a place or a named natural feature
  MISC  nationalities, named events, works, products, and species with a scientific name
  Not marked: genes, units, days and months, job titles, and things without a name of their own
  A place name that stands for a team or a government: ORG for the team, LOC for the government
A language model wrote and marked them; no person has checked the marks independently. No published guide matches these rules exactly.
Most names are invented. A few are real, such as the European Commission and Bank of Ghana.
"""
import re

TOKEN = re.compile(r"[A-Za-z0-9]+(?:['’.&-][A-Za-z0-9]+)*|\S")
MARK = re.compile(r"\[(PER|ORG|LOC|MISC) ([^\]]+)\]|([^\[]+)")

GROUPS = {
    "news style": """
Snow closed the road between [LOC Oslo] and [LOC Lillehammer] on Sunday .
On Monday [ORG Cedar Labs] said it would open an office in [LOC Lisbon] .
In [ORG Cedar Labs] ' report the losses take up two pages .
The mayor of [LOC Porto] , [PER Tavares] , met workers from [ORG Halden Steel] .
Shares in [ORG Halden Steel] fell 4 percent after the [MISC Norwegian] group cut its forecast .
Its chief executive , [PER Ingrid Solheim] , declined to comment .
In the final of the [MISC Winter Cup] , [ORG Tromsoe] beat [ORG Bergen] 2 - 1 .
Police are looking for a man called [PER Oakes] , last seen near the station .
Researchers will study river floods in [LOC Bangladesh] and the [LOC Bay of Bengal] .
After two hours and 31 minutes , [PER Okafor] won the [MISC Lagos Marathon] .
Interest rates will rise again , said [ORG Bank of Ghana] governor [PER Kofi Mensah] .
Next week the [MISC French] minister [PER Duval] will visit [LOC Accra] .
Regulators in [LOC Brussels] fined [ORG Vantor Chemicals] 12 million euros .
A fire at a paper mill was put out within an hour , and nobody was hurt .
Prices of wheat and maize fell for the third week in a row .
Two late goals by [PER Watanabe] gave [ORG Kobe Rovers] the win .""",
    "messages": """
[PER maya] is leaving [ORG cedar labs] lol
hey can u send the contract to [PER rui tavares] ??
heard that [LOC porto] is great in june
im stuck at the station again , trains are a mess
is [PER kofi] coming to [LOC accra] w us or not
omg [ORG kobe rovers] won !!!
ask [PER ingrid] if [ORG halden steel] pays for the hotel
back from [LOC new york] on friday , tmrw is packed
new job at [ORG vantor] starts monday
pls call [PER claire duval] before 5
who has the keys , i am outside
got tickets for the [MISC winter cup] , want one ?""",
    "other fields": """
Fry the onions in olive oil until they are soft .
Patients received 40 mg of [MISC Lipitor] once a day for twelve weeks .
A culture of [MISC Escherichia coli] was grown at 37 degrees for one night .
A paper by [PER Rao] repeated the test with a larger sample .
Mutations in BRCA1 and TP53 were found in nine of the samples .
In one night the [LOC River Aire] rose by two metres .
Nurses at [ORG St James Hospital] in [LOC Leeds] were tested twice .
The discharge letter was signed by Dr. [PER Amara Okafor] on 3 May .
The script needs [MISC Python] 3.12 to run .
Install the package from [ORG GitHub] and restart the server .
The tenant shall give notice in writing to [ORG Marsh & Reyes] .
Samples from the [LOC Gulf of Finland] were kept at 4 degrees .""",
    "ambiguous names": """
On Tuesday [PER Paris Hill] flew to [LOC Paris] with the [ORG Paris Opera] .
In the second half [PER Jordan] scored 30 points , his best in [LOC Jordan] .
The plan was rejected by [LOC Washington] , and [PER Washington] resigned .
Will [PER Will Marsh] and [PER April] meet in April or May ?
In [PER May Chen] 's view the contract was fair .
Away from home , [ORG Reading] won for the first time since reading week .
She works for [ORG Bank of Ghana] , not for the bank of the river .
Last year [ORG Marsh & Reyes] sued [PER Marsh] and [PER Reyes] .
Fans of [ORG Leeds] saw them lose at [LOC Leeds] again .
Present : [PER Maya Chen] , [PER Tavares] , [PER Kofi Mensah] .
The [MISC Porto Declaration] was signed in [LOC Vienna] .
Take the [LOC Porto] [LOC Lisbon] train and change once .""",
}

# The same facts three times: a report, a message with its capitals, and that message in small letters.
REPORTS = """
Yesterday [PER Claire Duval] left [ORG Halden Steel] for a job in [LOC Accra] .
The hotel in [LOC Lillehammer] was booked by [PER Jun Watanabe] .
A new office in [LOC Lisbon] will open in May , said [ORG Cedar Labs] .
The contract with [ORG Vantor Chemicals] was signed by [PER Rui Tavares] .
In [LOC Bergen] , [ORG Kobe Rovers] lost their third match .
The report was sent to [PER Amara Okafor] at [ORG Northwind Bank] .
Trains between [LOC Leeds] and [LOC York] are late because of snow .
At noon [PER Kofi Mensah] will speak at the [MISC Lagos Marathon] .
The loan from [ORG Northwind Bank] was refused in [LOC Porto] .
Tickets for the [MISC Winter Cup] are sold in [LOC Oslo] .
Lunch with [PER Ingrid Solheim] and [PER Martin Oakes] is on Friday .
The river near [LOC Antwerp] is too high , [ORG Vantor Chemicals] warned .""".strip().split("\n")
MESSAGES = """
so [PER Claire Duval] quit [ORG Halden Steel] , off to [LOC Accra] lol
hotel in [LOC Lillehammer] sorted , thx [PER Jun Watanabe]
[ORG Cedar Labs] opening in [LOC Lisbon] in may !!
[PER Rui Tavares] signed w [ORG Vantor Chemicals] finally
ugh [ORG Kobe Rovers] lost again , in [LOC Bergen] this time
sent it to [PER Amara Okafor] , she 's at [ORG Northwind Bank] now
[LOC Leeds] to [LOC York] trains all late , snow
[PER Kofi Mensah] speaking at the [MISC Lagos Marathon] at 12 !!
no loan from [ORG Northwind Bank] in [LOC Porto] :(
[MISC Winter Cup] tickets ? they sell them in [LOC Oslo]
fri lunch w [PER Ingrid Solheim] + [PER Martin Oakes] ok ?
river way too high near [LOC Antwerp] says [ORG Vantor Chemicals]""".strip().split("\n")


def parse(marked):
    """'[PER Maya Chen] left' -> (['Maya', 'Chen', 'left'], [(0, 2, 'PER')])"""
    tokens, spans = [], []
    for kind, name, other in MARK.findall(marked):
        found = TOKEN.findall(name or other)
        if kind:
            spans.append((len(tokens), len(tokens) + len(found), kind))
        tokens += found
    return tokens, spans


groups = {name: [parse(line) for line in text.strip().split("\n")] for name, text in GROUPS.items()}
in_lower_case = lambda rows: [([w.lower() for w in tokens], spans) for tokens, spans in rows]
styles = {"report": [parse(line) for line in REPORTS], "message": [parse(line) for line in MESSAGES]}
styles["message, small letters"] = in_lower_case(styles["message"])

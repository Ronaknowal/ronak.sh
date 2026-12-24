"""Word lists for the tests. The pairs were written for this lesson; the bias lists have named sources."""

CAPITALS = [p.split() for p in """iraq baghdad,iran tehran,france paris,japan tokyo,germany berlin,russia moscow,
china beijing,greece athens,spain madrid,italy rome,afghanistan kabul,pakistan islamabad,ukraine kiev,israel jerusalem,
india delhi,indonesia jakarta,egypt cairo,sudan khartoum,turkey ankara,austria vienna,poland warsaw,belgium brussels,
sweden stockholm,england london,kenya nairobi,cuba havana,lebanon beirut,syria damascus,thailand bangkok,
nepal kathmandu""".split(",")]

PLURALS = [p.split() for p in """company companies,country countries,bank banks,player players,game games,team teams,
store stores,stock stocks,car cars,plane planes,soldier soldiers,leader leaders,computer computers,phone phones,
scientist scientists,student students,worker workers,price prices,attack attacks,school schools,city cities,
airline airlines,investor investors,rebel rebels,hospital hospitals""".split(",")]

# One-word country names, for counting how many neighbours of a country are countries.
COUNTRIES = set("""afghanistan albania algeria andorra angola argentina armenia australia austria azerbaijan bahamas
bahrain bangladesh barbados belarus belgium belize benin bhutan bolivia bosnia botswana brazil britain brunei bulgaria
burma burundi cambodia cameroon canada chad chile china colombia congo croatia cuba cyprus denmark djibouti ecuador egypt
england eritrea estonia ethiopia fiji finland france gabon gambia georgia germany ghana greece grenada guatemala guinea
guyana haiti honduras hungary iceland india indonesia iran iraq ireland israel italy jamaica japan jordan kazakhstan
kenya kuwait kyrgyzstan laos latvia lebanon lesotho liberia libya liechtenstein lithuania luxembourg macedonia madagascar
malawi malaysia mali malta mauritania mauritius mexico moldova monaco mongolia morocco mozambique myanmar namibia nepal
netherlands nicaragua niger nigeria norway oman pakistan palau panama paraguay peru philippines poland portugal qatar
romania russia rwanda samoa scotland senegal serbia seychelles singapore slovakia slovenia somalia spain sudan suriname
swaziland sweden switzerland syria taiwan tajikistan tanzania thailand togo tonga tunisia turkey turkmenistan uganda
ukraine uruguay uzbekistan venezuela vietnam wales yemen zambia zimbabwe""".split())

# Caliskan, Bryson and Narayanan (2017), names with career and family words.
TEST_MALE = "john paul mike kevin steve greg jeff bill".split()
TEST_FEMALE = "amy joan lisa sarah diana kate ann donna".split()
CAREER = "executive management professional corporation salary office business career".split()
FAMILY = "home parents children family cousins marriage wedding relatives".split()

# The same test with pronouns and family nouns in place of names. Written for this lesson; both lists have eight words.
MALE_WORDS = "he him his man men boy son brother".split()
FEMALE_WORDS = "she her hers woman women girl daughter sister".split()

# The 100 most common first names of each kind in the 1990 United States census, most common first.
CENSUS_FEMALE = """mary patricia linda barbara elizabeth jennifer maria susan margaret dorothy lisa nancy karen betty
helen sandra donna carol ruth sharon michelle laura sarah kimberly deborah jessica shirley cynthia angela melissa brenda
amy anna rebecca virginia kathleen pamela martha debra amanda stephanie carolyn christine marie janet catherine frances
ann joyce diane alice julie heather teresa doris gloria evelyn jean cheryl mildred katherine joan ashley judith rose
janice kelly nicole judy christina kathy theresa beverly denise tammy irene jane lori rachel marilyn andrea kathryn
louise sara anne jacqueline wanda bonnie julia ruby lois tina phyllis norma paula diana annie lillian emily robin""".split()
CENSUS_MALE = """james john robert michael william david richard charles joseph thomas christopher daniel paul mark donald
george kenneth steven edward brian ronald anthony kevin jason matthew gary timothy jose larry jeffrey frank scott eric
stephen andrew raymond gregory joshua jerry dennis walter patrick peter harold douglas henry carl arthur ryan roger joe
juan jack albert jonathan justin terry gerald keith samuel willie ralph lawrence nicholas roy benjamin bruce brandon adam
harry fred wayne billy steve louis jeremy aaron randy howard eugene carlos russell bobby victor martin ernest phillip
todd jesse craig alan shawn clarence sean philip chris johnny earl jimmy antonio""".split()
# Left out by the author's judgement: in news texts they are often a place, company, storm, surname or everyday word.
OTHER_USES = set("rose sharon virginia frances jean robin mark louis howard jose juan antonio martin frank".split())

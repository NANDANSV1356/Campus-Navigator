"""Which classes each faculty member teaches (from the official
5th + 3rd sem timetables, 2026-27). Used to show a teacher only
their own timetable and to limit announcement posting to the
classes they actually teach. Key: faculty login email (lowercase)."""

FACULTY_TEACHING = {
    "veena.ms@vvce.ac.in": [
        {
            "semester": 5,
            "section": "A",
            "code": "BMEEK501",
            "subject": "Management and Engineering Economics"
        }
    ],
    "gaurav.pr@vvce.ac.in": [
        {
            "semester": 5,
            "section": "B",
            "code": "BMEEK501",
            "subject": "Management and Engineering Economics"
        },
        {
            "semester": 5,
            "section": "A",
            "code": "BIKSK501",
            "subject": "Indian Knowledge System"
        },
        {
            "semester": 5,
            "section": "C",
            "code": "BIKSK501",
            "subject": "Indian Knowledge System"
        }
    ],
    "rachana.s@vvce.ac.in": [
        {
            "semester": 5,
            "section": "C",
            "code": "BMEEK501",
            "subject": "Management and Engineering Economics"
        },
        {
            "semester": 3,
            "section": "C",
            "code": "1BCIOS303",
            "subject": "Operating System"
        }
    ],
    "vijay.cp@vvce.ac.in": [
        {
            "semester": 5,
            "section": "A",
            "code": "BCICN502",
            "subject": "Computer Networks"
        },
        {
            "semester": 5,
            "section": "B",
            "code": "BCIDL506",
            "subject": "DevOps Laboratory"
        }
    ],
    "balarengadurai@vvce.ac.in": [
        {
            "semester": 5,
            "section": "B",
            "code": "BCICN502",
            "subject": "Computer Networks"
        },
        {
            "semester": 5,
            "section": "A",
            "code": "BRIPK509",
            "subject": "Research Methodology and IPR"
        }
    ],
    "sumathi.sk@vvce.ac.in": [
        {
            "semester": 5,
            "section": "C",
            "code": "BCICN502",
            "subject": "Computer Networks"
        },
        {
            "semester": 3,
            "section": "C",
            "code": "1BCIWP307",
            "subject": "Web App Development"
        }
    ],
    "varshithadn@vvce.ac.in": [
        {
            "semester": 5,
            "section": "A",
            "code": "BCIML503",
            "subject": "Machine Learning"
        },
        {
            "semester": 5,
            "section": "A",
            "code": "BCIML505",
            "subject": "Machine Learning Laboratory"
        }
    ],
    "pramilarm@vvce.ac.in": [
        {
            "semester": 5,
            "section": "B",
            "code": "BCIML503",
            "subject": "Machine Learning"
        },
        {
            "semester": 5,
            "section": "B",
            "code": "BCIML505",
            "subject": "Machine Learning Laboratory"
        },
        {
            "semester": 3,
            "section": "B",
            "code": "1BCIWP307",
            "subject": "Web App Development"
        }
    ],
    "lathadu@vvce.ac.in": [
        {
            "semester": 5,
            "section": "C",
            "code": "BCIML503",
            "subject": "Machine Learning"
        },
        {
            "semester": 5,
            "section": "C",
            "code": "BCIML505",
            "subject": "Machine Learning Laboratory"
        }
    ],
    "shalini.ms@vvce.ac.in": [
        {
            "semester": 5,
            "section": "A",
            "code": "BCIXX504",
            "subject": "Cloud Computing"
        }
    ],
    "harshithv@vvce.ac.in": [
        {
            "semester": 5,
            "section": "B",
            "code": "BCIXX504",
            "subject": "Cloud Computing"
        }
    ],
    "rashmi.k@vvce.ac.in": [
        {
            "semester": 5,
            "section": "C",
            "code": "BCIDL506",
            "subject": "DevOps Laboratory"
        },
        {
            "semester": 3,
            "section": "C",
            "code": "1BCIOJ304",
            "subject": "OOPs with Java"
        },
        {
            "semester": 3,
            "section": "C",
            "code": "1BCIJL306",
            "subject": "Java Laboratory"
        }
    ],
    "prashanthmv@vvce.ac.in": [
        {
            "semester": 5,
            "section": "B",
            "code": "BRIPK509",
            "subject": "Research Methodology and IPR"
        },
        {
            "semester": 3,
            "section": "A",
            "code": "1BCIDS302",
            "subject": "Data Structures"
        },
        {
            "semester": 3,
            "section": "A",
            "code": "1BCIDL305",
            "subject": "Data Structures Laboratory"
        }
    ],
    "c.manjunath@vvce.ac.in": [
        {
            "semester": 5,
            "section": "C",
            "code": "BRIPK509",
            "subject": "Research Methodology and IPR"
        }
    ],
    "sonalinm@vvce.ac.in": [
        {
            "semester": 5,
            "section": "B",
            "code": "BIKSK501",
            "subject": "Indian Knowledge System"
        }
    ],
    "harshithc@vvce.ac.in": [
        {
            "semester": 5,
            "section": "C",
            "code": "BCIXX504",
            "subject": "Cryptography & Network Security"
        }
    ],
    "indu@vvce.ac.in": [
        {
            "semester": 3,
            "section": "B",
            "code": "1BCIDS302",
            "subject": "Data Structures"
        },
        {
            "semester": 3,
            "section": "B",
            "code": "1BCIDL305",
            "subject": "Data Structures Laboratory"
        }
    ],
    "vignesh.tv@vvce.ac.in": [
        {
            "semester": 3,
            "section": "C",
            "code": "1BCIDS302",
            "subject": "Data Structures"
        },
        {
            "semester": 3,
            "section": "C",
            "code": "1BCIDL305",
            "subject": "Data Structures Laboratory"
        }
    ],
    "prashanth.n@vvce.ac.in": [
        {
            "semester": 3,
            "section": "A",
            "code": "1BCIOS303",
            "subject": "Operating System"
        }
    ],
    "nidhishree@vvce.ac.in": [
        {
            "semester": 3,
            "section": "B",
            "code": "1BCIOS303",
            "subject": "Operating System"
        }
    ],
    "seemahr@vvce.ac.in": [
        {
            "semester": 3,
            "section": "A",
            "code": "1BCIOJ304",
            "subject": "OOPs with Java"
        },
        {
            "semester": 3,
            "section": "A",
            "code": "1BCIJL306",
            "subject": "Java Laboratory"
        }
    ],
    "revathy@vvce.ac.in": [
        {
            "semester": 3,
            "section": "B",
            "code": "1BCIOJ304",
            "subject": "OOPs with Java"
        },
        {
            "semester": 3,
            "section": "B",
            "code": "1BCIJL306",
            "subject": "Java Laboratory"
        }
    ],
    "shruthi.bs@vvce.ac.in": [
        {
            "semester": 3,
            "section": "A",
            "code": "1BCIWP307",
            "subject": "Web App Development"
        }
    ],
    "pooja.ns@vvce.ac.in": [
        {
            "semester": 3,
            "section": "A",
            "code": "1BUHVK308",
            "subject": "Universal Human Values"
        }
    ],
    "gvsoumya9@vvce.ac.in": [
        {
            "semester": 3,
            "section": "B",
            "code": "1BUHVK308",
            "subject": "Universal Human Values"
        }
    ],
    "mohankumarg@vvce.ac.in": [
        {
            "semester": 3,
            "section": "C",
            "code": "1BUHVK308",
            "subject": "Universal Human Values"
        }
    ]
}

# BCIXX504 group CRs (given by Nandan, 18 Dec 2026): when one of these
# three teachers posts an announcement, the mail goes to their BCIXX504
# group CRs instead of the section CRs.
BCIXX504_GROUP_CRS = {
    "shalini.ms@vvce.ac.in": [   # Cloud Computing group
        "vvce24cseaiml0083@vvce.ac.in",
        "vvce24cseaiml0049@vvce.ac.in",
    ],
    "harshithv@vvce.ac.in": [    # Cloud Computing group
        "vvce24cseaiml0160@vvce.ac.in",
        "vvce24cseaiml0002@vvce.ac.in",
    ],
    "harshithc@vvce.ac.in": [    # Cryptography & Network Security group
        "vvce24cseaiml0115@vvce.ac.in",
        "vvce24cseaiml0088@vvce.ac.in",
    ],
}

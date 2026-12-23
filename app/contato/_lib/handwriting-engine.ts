// Single-stroke plotter handwriting engine ported from longhand-notes-landing.
// Hands: EMS Allure (script), EMS Felix (casual) and EMS Elfin (playful) by Sheldon B.
// Michaels, SVG conversion by Windell H. Oskay (Evil Mad Scientist), SIL Open Font License 1.1.
// Extended with single-stroke Brazilian Portuguese diacritics (´, `, ^, ~, ¨, ç).

export type RawHandName = "script" | "casual" | "playful";

export type RawGlyph = { adv: number; strokes: number[][] };
export type RawPara = { text: string; align?: "left" | "right" | "center" };
export type RawStroke = {
  d: string;
  pts: number[];
  cum: number[];
  len: number;
  ci: number;
};
export type RawLayout = {
  strokes: RawStroke[];
  width: number;
  height: number;
  size: number;
  chars: number;
};

/** Single-stroke hands, ASCII 32 to 126. */
const HANDS: Record<RawHandName, string[]> = {
  script: [
    "hf", "ha-9hv9imUMD9fHO9fb-X9faZY", "hM-29iJa9fc-9gm9gkZ9fb",
    "jo-9hn9i69fD9dQ-9iD9iu9fG9dR-9el9hs9i2f-9c19e69i5e",
    "iU-9hd9hlxtmvasTjHe9fhWLOWQdWfS9gm9fUlSXVQaEiYh-9hc9iFXX9fX9e89fU9ep",
    "iJ-9gv9iiNXRPeKnVtgqpmqftalXivY9gjgumOH9fO9e39fZ9e_-9g_9guSMdMoVpetpmpg1XlPfTW",
    "jP-9iX9ilWbXRaVeU-j3VpQlGbKXWJlKpLvM9fIYGLTGmJuQ4Z8h5l0qtwnwhucoZs-57eXWV9fhLFTITTMfVlT", "gr-29iKa9fa",
    "hw-9h99ir9fMC9fc9fgL9fgS9fYd9feiBmO", "ia-9hd9irs9fgd9fQN9fND9faDJFSHW",
    "i_-9g79iXgd9gn9er-s9hZ9e99eq-9hc9gq9eSb", "i3-39g99h6e-9fa9gv9fR9eY", "g1-4sjWG9fd", "hv-9go9g79g5g",
    "g4-9gkuaX", "iN-9h59ik9fG9e19fh9fVE9fY", "im-9h19iSVkIfRYENQQSLV9fhcFoFwSyY0i4s22s5m7e2YyRqRoQiMf",
    "hf-9gr9hx0wsuotle9fQ9eTVCbO-9feXtkuewfye", "iw-9gy9h7dgen1vzl3h3YqWlLWKLJEJJPHQIRSXZZSWemkmoivdvYpW4U5dtlpnil",
    "im-9g89h9ivuq0kwfyZpPfOZULO9fbWRabgclxd7YrZmTgJZOPONSLW9ffZMhTlXrgoij",
    "iM-9g9ck4r9gm39g2z9gr9ffD9ffE9feJNQUP1p9grdxaxeymnlll",
    "ih-9hQ9iYF9fbQGsm1mxfwauVkPeOYMNJLSGUHaLeOhSkXqbqjl-9hK9hz9hJiyc",
    "iX-9iK9h_fvWqMhBZAGMIQAX9fhgHrOxYyetlwsquk2awQoMgObTU", "h9-69h_nzto6f9gga9ggcoj9fT9fQ9fc9fTEAPDac",
    "iU-9hg9imBRMLgLkRuWvexYqMdJVRFNIRJcLgPlbypz4x9hS9gsspixYsQkDd",
    "iX-9hc9hSSVLcKkVre2p2vttm4iyXsMhLYBXJOFLMLPQXNaQeQpbnew", "g--9gx9g_bZ-T9fWbY", "g4-9gv9g_aZ-M9fVjZdZaXNH",
    "hx-9hi9iM9e39e559fcpM", "ii-9gv9hQ9hgg-9eV9fRpi9had", "h2-9g_9iLxBuO9ez9e2",
    "iN-9gj9iMhpjj9giw4dsUmHWJTOPSSXNQWTbW-L9fbZY",
    "jg-9iX9iBHn9ffRGMOMWOdQkWoati9gk9gi49gfjeSGZNcJlWwfyvw4n0g5V1FuAh9ffa9fcP9ffEKEQ9fZhCmL1L9ggV9gmf9goo9gk2wylsgrcv",
    "kJ-coiQtU0b8p9gh489gf9gi9gnw4x29gg9gjjgJ9feK9fIT9fYeHkLpa1qxxpr-9ceZf0nsylxf9gvU9hLV0elimi",
    "jX-29hSMoZrj11w9g129g3m9gldzWoSdNXURU9feT9fVY7I0LnIaISPMSHcOeQjXsaqBKbko9gf9gi9hBq4qqthne",
    "it-9hK9hb5g9gfv00pyZwLm9fRS9fgI9fe9fZM9fdX9fbqD9ggQ9goi9ggr8xwx",
    "kC-9ij9iLDSMEaNN9fbJ9fTURXgWveyh2iO9gkD9giT9g2m9gi065s9gmb9goN29fhr9fJl9fPV9faQENPIbLpOtX",
    "jV-9im9iRfLK9goIsFbLIfHnFyDtbflUiDd9fTX9fdETDqF9ggP9glf9gtl9gks6xqvgkdq",
    "ic-9iB9iQKYNMVGQIP9fhRGdRiYqgpt-9fP9hMSmWwr63u9gzo9gpa8a9godnjafMLZSeS-9eG9fOVZ9hep",
    "ju-9jO9igTsSkCe9fXT9fgNAHMGSJZIhIqO0R5b9glo5w80rrkltojjWcQHH9eyE9fWE9fcERHcTnexny349ghz6t9gfo7k",
    "jr-9hJ9iHhe2rz5UC-eeA9etC9fOF9fgERPeMldk-9kL9i8JVTLF9fGS9fhWEhNlWsevqwxor-9cnic1qt9gnj9gzX9gsV9gkawijh",
    "iJ-9h99itI9e6L9fRQGPLRYMcIfalmjpWqc9hTf-9fK9hoQwlywt8j9gzcuX",
    "is-9ih9izXXSF9fd9egF9fXNLBPHkYyr49gi9gh1t8r3l2j-9ennRnd1ru9ghp9ggg6aqZ",
    "i--9gh9iF9gfty59fT9eFTLMFOJFNIcTiVs-9kG9i99fQB9fS9fb9fc9fcHC-9gm9g4s9fKz9fb1SvhlqXp",
    "ia-9g69ggge9gux9gp9gh39gsi6-feVyNiEUICO9fO9ff9eiUPWUab-d9gyBXhl7U9gqB9ghL9glP9gqhvqjmeu",
    "lS-9g49iGynomnplpjg9fd9egJ9fWL9fgOPOZVpiu79gj9gm9gq9gy9gv9gfwxiwXnHa9fPZ9fgWCkfw89gs9hCx5vqrdjXhSUCK9fVYLeKoL2h41ns",
    "jp-9fHViQtWzi4w19gk09gp49hIm3g9etj9fdv9fatQuawn09ggs9gln9gxg7btYtxEsW-9dAP3qmnnu-9fW9fb3qmnnu",
    "jV-n9hSr9gp359gly5n5d3azNpFhMa9ffS9fhHAHKGT9fZcCrO9ggh9gqs4z39gmxoepd",
    "ig-9h-9iQOaRWUSaOYRPFSHXLbWdWiWmhop-9fc9hMPnavjy0v3q1l9ggi9grb7TuRgMVJQPKU9feT9fNVJh",
    "jI-9iv9izxVoMd9fcR9fUC9fXBIJUCZ9fhjFsP7e9guu9go34yr0q2k1axSnKf9fgZCNBIIMS9fXQTifjtd3S9g09fd9ghL9gpX-de9gjkpsfldv",
    "ig-9h99iPKcOOaPSEJ9feRBbSiWoilk-9fb9hRRrdxlu5x7n9ghk9gmd6b3OoKYICJAT9fhVGd9ffhdk6JvB89fe9ggG9giP8etnlofm",
    "ix-9it9iRloeqQo9fca9fWQJLdL3T9gmS3QpPcRVRHL9faP9fNTEiVocymxurwn4m",
    "iL-s9hfSpbxo1xs0l0i9gtd9grY9gqerhViKCcUcQiZ-9fK5LWPO9fa9e8P9feeTjYmkno",
    "io-g9h32purutimmeME9fZ9eraEjJwY2m8z9go9gm79gkz9ggo3ctUkSZRXSKVEW9fdV9fVZ9fdeEiJkUnalemh",
    "i4-r9hyRwkzqn7j7g0exX-9fewf9ffVEUMSAS9fhZIeIpX0e9gfv9gh9gf9gk9gv9gq9hArupmplie",
    "ku-v9hvWmXvow2q8i9ggdvblb-MsXBPHD9fb9fg9fMULbPgTiZmbrgzm2s9gq9gj1329gglwgtctVabOfHdBk9fhpJsR0Vugqju2p2k3gub9ggWzNqMjTdYZ",
    "jK-v9hyRnbujuyp1kwg6btcpb-OnY9fdi9fbj9fgs9fewGtVznwtoq-V9iGJC9fH9e2BBDDDKEM9ffTHhRjYodj",
    "id-l9h51oxtsukihfQCI9fYL9fXbLdKmPxewn41vx9gj9gxr2kxptrlpfLSRQE9ejM9fLSEPFRMOPJQKbVhXrfrluwy219ggv9g8zle",
    "id-9gk9iLcsprxl9gfg8c2a9gjTrinjhnWfTYUV9fhD9fd9fd9fa9fULLAJRXVcZkij9ggS3L9giJ9ghN9goexnmwbs-9d89hfdZ9hgj",
    "iE-9iP9ij9fge9fh9fS9fd9fGJ9fYXO9gie", "hf-p9ij49fN9go9eX", "iA-9hr9ik9ggcL9fVB9fOJ9fgH9fe9feg",
    "jG-9gv9im9gw34E", "ix-XV9iwe", "hm-w9iD9ghK", "iE-9h89guURSRLSPbXphyo9ghZWFFDIIVTqg0146wzkyehb",
    "ho-W9gu9gp9gk3yyvz5j1TpIUIBF9fNP9fZc9ffgZi1y37w0jlUfTUNUOFKRZ9fbX", "hX-9g99hNdpUhFVBAWVYPfTjT4c9ghoyvqt",
    "hf-9hS9hOYpThDWEMJIXNgQvVvq2z346z9gk89gi9gikxeoRhKVSRMDRFG9fMT9fbaClRpanh",
    "hX-v9gr9glxntbpPfBNSVRPWRdRjTzV9gjn41oq", "hU-D9elqpv9g429g_29g19gg9g-1yqksYaGF9fZB9fhAFQXHcfk9gtd3h",
    "h1-9hN9hYCe9fgO9fh9fhYRjQoV6q9gx9g0me9fZ9em9fg9fCQSRXTcRnj39gr9gltp9gs650ww",
    "iM-W9gu9gk9gh9g69gq48j3MiMQNLL9ffK9fbI9e79gt9g32uojkYbRSLWDkQvetpwups", "g--W9guvrk1G9fDiPwaytrtms-H9hJXV",
    "hB-W9gu34nkgb9fQ9eRH9fXMJPYPhYrlu549gu9gf9gf12xxx-Y9hLVUja",
    "hZ-W9guuvuz-Yj0e6w57tzhvTmIWMKA9fJD9fAU9fgpo0846xtqf-9fOFq9fNw9fg4Ouellfjdm",
    "hB-Y9gs709gl9gp9gn9g7apNhNTG9fcD9fQN9fdYBmPudxmxynr",
    "is-W9guywluC9e3wx9gh9glusqlkffXbVI9fW9gx9gm0mTPS9fehPta0q27", "iR-9gl9hSD9e09gk9gp01uopiiYOBUGeRnWtguptunr",
    "hi-9gx9hURlLSLJWMaJvN0mzwq2goenZe-R9fhiPmXofonuw", "hZ-k9haG9e0E9fCR9fZXZ9gp9hlqY9ggr9gfwr1gwUqIXNTG9fgNB",
    "iI-9hR9hUFk9feN9fhCYPgRjUvdzrvy9gg9gg59ghRcB9exB9e2b9fcmQ0emqh5b9gjW9gkwc1rusmq",
    "hc-W9guv489gsDMeXhc9gydB9feOBiL1f54or", "hM-W9guomlpmvqv9ghrpgrbgWcWaa-9e7IjT0SoSdSTRMTSZQdbhenjj",
    "hJ-W9guromntx49gsWf9fU9elaJlTxf2zvw-9fM9gp9g0g", "h8-q9hNNHWHdNqX0k9gl9gvu6mcD9fTbCrXui1yru",
    "hQ-W9gu01indkWjVe-oZb9fXXIeL9gg9gt262yzrpb", "iL-v9hXKATDcRhVqbtjuw79gtldPCcHlRsa6u59gfr5esYsRh",
    "h6-W9gu19gfvhiTiMp9fXvXvlsttz-Q9gpVd9feDBFB9fgLDaWZR",
    "h6-09hOJKVTaQdSiVqasi5449gfstmdH9fQH9fFL9ffKBQRDfWqp15z9gj39gjx9gk7qt",
    "iK-n9gzqwtswg9gqTukgjYiVZ9es9eyQaalmmqe9gmJ2dvqz0rv", "h6-9hs9in9ffYNFdFUPQaNduVlRWNSSUInLoaqc", "hK-9gh9ird9dO",
    "iM-9hd9ipxbnVbPUQO9fgrZucDURUZSbJVNGGUcHd", "h7-9go9h0nnre9giRon",
  ],
  casual: [
    "hf", "h5-9hm9i-Z9fUM9erWL-ZGWWlUmnXn", "h3-9gv9jET9fW-9gz9gsV9fS", "i2-9g_Xy9iR-9goeL9du-9go9gx9eYf-e9g49hte",
    "h0-9hN9hsghJei7aDMZUVbTnPpTrOnPeTYVTZVda9fei9giPeTj",
    "jd-9gki9gn9gu9gt9g79gy9hG-9eUbMVUObNkMrUthztkwduXpXkPf-9hd9ecLTTMdNjNuXzjstlxZwToOh",
    "jI-9hm5MNTXIkQxZ8i9gjt9gl033qqahSWQQSQU9feNym0h9gge8fsd9fafVAaJcHjKnRkawty149gg", "hV-9g19jHU9fS",
    "iH-9hn9i6DAQDT9fbc9fYjCnKyI", "h9-9gv9i5xGqBh9ffY9fZR9fdPKHH", "iT-9hD9hot9hF-9fW9fM9hE9gj-9fGk9gv9fU",
    "i0-9gh9hJ9hre-9fL9g1e9eU", "hk-9gwfSqmoqRXNSM", "iA-9gg9hJ9gjf5k", "hk-9gv2VVnUnmVp", "iK-9hr9i69fc9ea9fZ9eh",
    "ie-9hQ9hzCTOGWHhDoJ1Y6px1m7c7SuQiTe", "hu-89hc9gg2N9eP", "iJ-9gf9hlynzitWiMXHLIHIIMze9glgodkfpl",
    "iG-79hjzp1foVjOYORSPTvdqVjQcOWRQRKcKhOk", "iO-9hF9fh09iSLGM9ffGBOI9g8ezgvi", "iS-yK7U2fwrm2dyTqLjAVp9hDnm9gwd",
    "iX-9gx9hFumwhtXkSgLYNRNKYJjTqX1i5p6v20t0kxc", "iF-9gvDs9gxx9gr19gs9fcd9fdi",
    "iV-9hBjImXnbup29gs9gktyhwRpJbOVWPnJ9ggCtNhLULQVMc", "iX-7K5i2suxl4i0c1WuMpEZNPWJhKqQ0bqhnl",
    "hq-9gz9hvVTnUonUq-W9emUVoVmmWo", "hq-9gy9htVVnVmmWo-Y9eUSqonoTZQOJ", "jC-9iM9ho9fPK9fWF9g29fg9gqK",
    "iz-9gn9hP9hpe-9eN9fS9hre", "i1-9glm9gu09gw69fY39fOz", "iM-9gyyVVpTmmUq-Z2bxlwwxxvrwl0buTpLdPV",
    "jW-9i3tGLAT9fYi9feyM7g9gxr7139ggt9gsf5Qu9fhb9fdNDIRGct9hKSDQKIOTYe1l6uuxhvc",
    "jA-jgzeqkrq9hR9iS9fUeETONYNdL-9hg9hAb9eh9fNe9gzee9fZiLlUldum",
    "iv-y9hWj6p2xv2o3f0czUjMbRVOQVSbZexbvVmPcJVMNQKW9fNdXbqsox09iA", "iU-9iI9igHl9fcTGBQBXDfFrDrQ0bsmyw",
    "iu-59hYh7w82s2k8d3UvEg9fhX9fgQFLIKUMa9fafZconpy29iC",
    "ip-x9hlj9ghmrrpvl9hYe9fAeV9fca9ff9g3e9fIeZ9feZERDVXpk9hJdto", "ii-9ggg0frmnvp9hD9gze9fNeq9hH9g_e9e4eJbQWSTWMfH",
    "iX-9iP9im9fhjCXEJOFRCbDi9fgrKxWyjwtpq-J9g59gheYMV9fIYKUMVRVV9gye",
    "jH-o9hkdzmxqttmsh5ejgYYXEQ9ecWMUSSaOf-9h89ij9gjeXcW9fea9fd9ese9hTeW9fMaRbWXVUUjh9ghewq",
    "hy-l9hkeznysuvn9gmfZdX9fhV9fRY9fZaLXSPMmk9gnesp", "hx-VDvTzb0tp219iViqloab9fedITSNaReH",
    "jF-r9hle2t5yswf4eabT9fcX9fGW9fSWRVWRcPf-9iY9igPhPbHORGaLeM49fR9gq9fE", "iI-9h09igMnMaMPVMR9ecYTKMqjvc0P4M5Szdqp",
    "j3-x9hlg2p2uqvj1e6d-9eS9ddzexomo9g69iPkcd9dpw9gmy9gux9gkowwubLZ9fId9fXh9fRyr",
    "i2-u9hmh2n0tsxi9ghe-9e59dgxeplos29iLmes9fX9gl9ePaUnuk0u9hbhxluihUbDe",
    "iB-9g3kSiVmR2d9gfm9gfq1uwsrxmuVsFh9ffZDUGMHOSMX",
    "iJ-j9hci9ghuz4uzi1f2ZuSjJWJMNSbUe-Q9hOVEY9fVS9fAaSXTQVmi9glfsl",
    "iY-9go9g6SpW5m7qwwtzkugxSpKgIaBUJIFNQNUNaBejg9gia9gmKuZyhun",
    "ir-9hZtPVAgXZnoqwz9h2jv-9e39ezg1p4vuynzhwe3asVmMbNTPRVSbOe19fZ9gf9fS1B", "h--tqyV9gfgrpntixav9fY9g2Zujwsnujwcwa",
    "ia-n9hmeymzrstm9hne9fGeXDX9fHW9fUUKXWTXnh9gmfro",
    "jL-n9hkezmysvrl9gsfadT9ffT9egjHnXretov239gsu9hOiiaaL9elb9fegNmTwbno",
    "ix-i9hkh1o2wrxkubnOkEhAf9fFdE9gq9hO29gwp4akNe",
    "jz-n9hli1p20txhqYoMiGe9eodI9gk9hD9gg9hMpmVSbAf9fVm9e909gpv9gju9gjm2fsakPe",
    "jJ-nk1etlyw19gg9gj9g6x9gfopmhrepa-9dh9fNfvmypswiqfnTkS09epu9fXnUmaqjuq",
    "iv-o9hyi0nxppxeoUoCv9fBnD-9go9h8wehXWL9e49d9HBQURdEt",
    "ix-9gg9h6etmynoyi9gjVvbueqlPP9e99eqJG9fhFjfydwU9gxAzZrgsv", "iG-9hv9i79fceC9cy9glf", "iU-9gj9i39gl9eJ59e1",
    "iE-9gz9i79gieD9c09fdc", "jB-9gj9hN9g89hN9g19ez", "i3-9gjY9h0e", "iE-9gq9isuYpVtN",
    "hn-9hE9hqCgKVQFZ9fgeFgRtt08r0t9ggN9e3bDuo59giqu", "hf-9g_9i-JcKNVJN9d1hUug3vr6j3fzdvIJI9fgO9fe",
    "hN-9g89htUjNbMKR9fgdLfMkRpTwvyzy6", "hn-9h39i8LeNUUNYGY9fTB9fMPINPb7i9gjn0mpqkriqckYX9fAX9fcws9gm9gw",
    "hJ-f9g2vp0zlphqZjUeNTSMWDbJiNnRmW56vyqv", "g6-9fe9fVsctkstkxs9hxKe9g1g9ffdh1i2qzppshub",
    "hU-O9fW3euippn0s9hyDfRXRPYHY9ffeSgOsp9gh9gtu9gn", "hj-9g-9i-NePXNIW9fJV9e_Y9fdq7w9gfx4stkghQM9eycN1y15pv",
    "gx-V9hgrqkhT9e-ZHeLxvtu06-9ff9hfeRbb", "gg-9fE9fW0etqouk3k9gkm9hCRUYY-89hAcUaa",
    "ho-9hA9i9NeNVRQYIL9dys9g8v8rttloeiYeRTPUVNU19fF0zvytz", "gw-9g_9i8ShMXOLZGM9eOcExu38qv",
    "iQ-R9hjytO9eWu9gju8t0rskgiZYGP9ewl4s59gf9gwpnkbK9eidQ0xw0u0",
    "hw-d9hitqljaLa9ffZHZ9fefaduv1q2tz05iehNX9fhU9fXaHsqzz08", "hP-rfieslrtq0k1d0XqYpGTPKUIdKhKjVlU",
    "hJ-T9hjytJ9d6YKGN9gs2-c9hLgfl3v1ttnliIdHYFXJURRZUgYiXo",
    "hL-9hH9hxSMSCL9feSONQb9ggk9gjlyqs0ktflcP9erU9fIaUHP9gt0", "g6-R9hhtqljQ9evdDm4p2n3qykmniod",
    "hQ-9hB9htQlRcRUZSjPqQoQlQdRUSRWTbQl", "gu-l9h-dPMdwg9gif9feda9fVZBU9fZwt13u1",
    "hj-S9hjztX9fhZ9fQe9fgrrw239gvp3W9fgY9fgY9fSxu9gk9gu", "g_-H9hifeoppjh9ergJqsq1q5ith5",
    "hn-G9hjqpoihcc9e4h9fdtxp1o3joo9ggYYg9esgMsuq2p2jxgydj", "hr-t9hjrooj9gk9eQrlmn-9eoQqgkjnp79gvv9ggnmrg",
    "hH-R9hjhfxsX9fUZ9fYgGyzv4p0u9gjW9fbX9fLY9feXOUWQZEg", "hi-09hivpofycte9e19eWukzc8Zom",
    "h7-9hl9i8MWUMZAbEaQYbSanZpSeOV9febIiRrV", "hg-9gs9jKe9cM", "h4-9gz9i8uVhUdGaIeKgTlamaSaVWXPcFeHcNWUTVYe",
    "jO-9gl9g8xovixa9gkSvexm",
  ],
  playful: [
    "hf", "g7-9gw9iiiOc9ep-a9fScSoehqTe", "hM-9gg9imgYe9fd-9gg9gpeAaT",
    "id-9gv39gg9hyh0-9g1gXN9ff9eC-9g19gt9fYc9fUe9fYZ-j9g29gzi9gtc7h",
    "hn-9hBae9h_btaveu-9gf9fSdmHwTfTZVUcSjPyK1KqOePSQUZScSfRrYpfm",
    "iN-9gzt9gu9hvr49fMSQeYgUVaKfOnUnfpqexdpZm-9hJ9fJTYXOaQgPjVpbminuhwcsbkTj",
    "i2-9hh9iUYJiaWpUhVcWZcUgXkXrbXhKXOQZRbEoIvRwZzfwmrugqZrSv-9fXKhnnltizh9gpotomrbqZjVhTb", "gp-79ixe9fL",
    "hK-9hHGK5Q9ggY9ggc9ghi9ggq5tutn", "hH-6Ntzq4l2e9g4X4T0F9gh", "hr-9hC9hKg9hm-9fX9eo9hJ9hD-9e2e9g89fLpQ",
    "iI-9hRygeY9ht-9fM9fF7e9gnh9gnj", "g1-9gokUegqpdeITL", "hn-9gh9g53jtcui", "gz-9ggvcSpegpTf", "hN-7r69hep9gz",
    "hj-9g79g4qetnnzerRxNoNeTTZReNjOkVvX", "ha-9hGnh9iKgTCLQZPd", "hq-9gw9h9iVZTUaViasfytzwkuZoNgMbGU9ffQCL9fe9hCl",
    "hm-9g49goaoOdVYaPhRqTucyroyfzZ2VqSlTeZbZYut49gfvwBeFf", "hn-9hm9gh9evO9gj9hXu9g1-k9fXf9eOdE",
    "hh-9gy2bkXeVYePnRwdzsmwgvWuSvUgSZXYYWcVh9g_b81b5h", "hy-9g0jgzpvsitRiNXRUXMeOsR4c9ghm9ggw0vrsgsarV",
    "hn-9glV9gq9hyq2moki9e_ZLi-19fM9g2U", "hu-9g-i3mmmglljeojqX3SvVoHeXpeupsserXlTfQYXTaHeRVTMcMfLiOnRvX",
    "hu-63gejStXzmwwn8b9glO8WoUiPZVSZRiNmVrbrknnlw", "g--9gj9hlcSpegpTf-f9esdSpefqTe",
    "hA-9go9hhcToehpTe-h9elVegppeeHTM", "iI-9h5r9ei9gh9hi9g8", "iT-9gh9gj9hEc8g-b9gtCb9fAh",
    "iO-9gg9he9gvL9glSzV9fbN9fWNIW", "hh-9gs9g8i9g9gSmczsn8a4TuPlMVWXbXdPbVkWnkgo",
    "it-9iJn9faY9fhlC9ghZ9gtx9gp416k4XyOtJgLSGSQOXXjXqewgsZoVhUXTDeRfUjakh09gi",
    "iV-oIyfuaNi9gl9iWs9gkgk39e229e-iN9efe9hgfr9fXLa9gik", "h7-9gkW9gjs3vlrcsVqWmThEa4j5vszhzczWvMtKl9fEa7eq9c-",
    "iv-9iu9gkOLISIbEiEsNyR8d9ghr9gm053o4j2b4NhuaOgO", "ia-r9jC8f9gma8SzFoEiCWDKFHOHS9ffY1hQ9iy",
    "h_-9h9odHfo9ercRbuhd9g64f5djsbGcn9fehLdf9hCc9g5Qgwb9hQeeOg9gi",
    "h8-9grSxkkeUea9g29g0jgRcyeX9fMZU9h6eaCe9hogerf9fhfY",
    "iF-9h49i5cHflicViTmJgMWMLT9ffd9ffg9fetIxV4ltvm1g9gspd9fXf",
    "iX-9ggY0mUab9hDU9hsScqgnh-9he9dEYdIbqgt9ijl9ghpeHg-a9d79evf", "hJ-9gjc1lvfMeS9hPa9hPrgldWf9fdX",
    "hq-9gjkThRWZPpK1a3kxwn1e5W9guN9haKY9grp",
    "im-9gjK4lTba9haa8c9hFsg9fdZ-9iPaAhtbA9ffA9fbDFTbykxfrXy9ffyBtTthnpgkZqXkXZ",
    "hn-9hooZAgq9fgh9fgeNbwhe9hud9gmg9grTe1f", "jm-oh9gmiSdt9iEj9g_9gv9dp9gr9g609gi59g1fpa9fbw9dd7k9fPU",
    "iN-0V9gokMcc9hUb6e9g-9gl9e49gt9e6g9hVh9gql9givc9ffh", "ii-9hu9ipSj9fdTIFU9fcg9fcuE7P8g80pvm0d3V6UvSoQf",
    "h1-9ghc7iPbi9iIX9glVqIe9g5dzXtMmKeJYMKNIZPe",
    "im-9iArz5gmjogxX9ghYvNtUfPk9fZTIDWFc9fgmDsQxS3ctjrpK29g99e_vbnmgmbmYlWeda",
    "ie-9gkC9gglPac9hea9gsk9g89fcX9g2m9giduVpNgLbMQPLUNZAc9gqgqWpJp9fhn9fgsHtXuinmeqbnUnXbcY",
    "hq-9g29gfcqQkQYYOiQpPwX1ovxiwduO8E9gpVyezpvmjpgpYuPkpPB", "iM-9hHR9gliNdW9ir9g3ffWdmivaN9eMZgxdJbP",
    "iR-v9i99gijMbl9exl9fCpHxXwjups7j4d9heRf6g", "iM-09inwiUc29e919ejn5kss9g1m4o5s6Phsbxe",
    "jG-x9ikzgsjLZq9fIiCp9fTgKn9giozq9g0gskngpjDq9fP19etn9gwn9gpess9gfg3m7Pd9gkd",
    "iY-tX8gQd9hO9h8mx9gf9gtrd9fhh-9ePY9gplMbm9fdx9fU9go9etjQvNpZsgmlgrYmXd",
    "iU-z9i72jRb9gg9e3xDa9eYGc2gwd-P9hq9gj9gypzz9gkNi9gfWhc", "iB-w9iLh8eY9g0h9g4hYePLA9fFKjzZyeJe9fh9e3PE9hYpfsdE",
    "hP-9hQQAbe9gvU9g0b9gqe9g49gke", "hY-9hTvB9g-V9gfN9gm", "g_-2Duehhf9h5h9hMId", "hg-29g-9gh9hou9fTr9fM",
    "h7-2a9hgd", "g1-y9jH9giE", "hh-9gg9hYatlquoyapMhJf9fgaROTOVPcSldwkpwi0ekdoThUf9fZncoelh",
    "h2-p9jL9gmhMbn9cz0X2iyxlxbzXtPnHZRTVRZQh9fUSaZb", "hj-9hV9hOk9gkcRQoQhMUTGaGlLuNzbqljj",
    "hy-9h1dLdUaoie9g-b5XmPgLYQQVJcJjOqTqeuqoslyj4k9h-Bc", "hX-9hTpURNYMqW9gfg9gjq9gfnjqdmVpD9fNb",
    "hJ-69fL9gvnHbX9hac9g54flhQb9fedafzdg9gzi6mtvmvftTkWfX",
    "hq-9hF9g2rqmzhhxlJXSuPpUeKRWGkMpWpcwihCeGuPpRiHePLLBSChJsUzi7owpq1lrdtY",
    "hw-0R9gkoMYY9iEb9hUjgZbPe-y9eBtwxnsbmSjHgJe9fMPa9ghl", "hB-yr9gpiLdh9hdNe-j9hBeVocepUe",
    "hC-r9fJUfXUhPtUzjx0i2Y9hbg9g4NYLa-29hLXZoYqkPj",
    "hz-zX9gklNbZ9iJf9hZui9feY-9hj9ecGfnYMN9fUA3t39fQt9fgvDrarklpcrWjZdbZ", "g4-19fgge9ggqNXZ9iNh9hMriPYPe",
    "i5-9gfUtjxhKbd9hIZ9gtphAYyhl9fKs62wqgkVh9fgeEm9giv6vssgkNg9fed9fHMX9gnn",
    "iA-1R9ghjQdd9gxi9gog9gsXiKd-39fM26yosUnPgMf9fWUb2j", "ht-9hM9h2PhJXWOeHnPzU4mpyf2VqRe",
    "h9-9gh9ep5inhQba9g3T9hPd9gpt57t2VoFaDSLHXNiOsY2b9gle3oiDW", "h5-9hx9iQV9fLTMPTKaMpVvf3yuygxSoSfBd9fUU9edkxyxmu",
    "hn-9gfY9ggnLZa9gue9gpa9gmObugl9fWr4zvtimXjVcTZZXe", "hV-9ggYYmVeXUiMoTxcwnosg3R9gjM9gnZ8pzvjqakWmnNE",
    "hY-9hKynmnagTZQOWPhStZ9hrLb9grjGcd9gw", "h_-y9iA5eVcb9fMe9fhlQlVjey2hsw5nxhxf9e7h9fUTaqiwh",
    "h5-u9h9ylXa9gn9eN29gvo8t9gmQd9gfe", "ip-p9h_xhqjPY29ephBm5i2y9gwiJ29eyiVlgn9giw9g0j4TlqXtgkh",
    "h9-t9hxff2iUc9gt9et59fZrQqcmjirZoXb-9eMD9gfgQe9hX9iVRj4W",
    "hy-s9fPXmQeVScNqQxe5q09go09g1s9gtt9gi-9ff9eo9fN9hTngFa", "hq-39hae5fU9hJpL9ffL9fYMgwc1gHbA9fH9hHZiuZNgO",
    "hV-9hTIOaOkY0g9gxUyWmVhbbqewkozd9glk9gmkpqiod", "g5-9gone9hQb9g8dj",
    "hR-6Diephste6h9gljtpkmgLaUoash9gwZ5XrYiThWZ", "ia-69g5stslxYyV0Ytkro",
  ],
};

const GA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const GQ = 4;

function decodeGlyph(s: string): RawGlyph {
  let i = 0;
  const v = (k: number) => GA.indexOf(s.charAt(k));
  const big = () => {
    const n = ((v(i) << 6) | v(i + 1)) - 2048;
    i += 2;
    return n;
  };
  const adv = s ? big() * GQ : 0;
  const strokes: number[][] = [];
  let cur: number[] | null = null;
  let x = 0;
  let y = 0;
  const rd = () => {
    const c = v(i);
    i++;
    if (c === 61) return big();
    return c - 30;
  };
  while (i < s.length) {
    if (v(i) === 62) {
      cur = [];
      strokes.push(cur);
      i++;
      continue;
    }
    x += rd();
    y += rd();
    if (cur) cur.push(x * GQ, y * GQ);
  }
  return { adv, strokes };
}

const glyphCache: Record<string, RawGlyph> = {};
export function glyph(hand: RawHandName, code: number): RawGlyph {
  const k = hand + code;
  let g = glyphCache[k];
  if (!g) {
    const list = HANDS[hand] || HANDS.script;
    const c = code >= 32 && code <= 126 ? code : 63;
    g = glyphCache[k] = decodeGlyph(list[c - 32]);
  }
  return g;
}

type DiacriticMark = 0x0300 | 0x0301 | 0x0302 | 0x0303 | 0x0308 | 0x0327;
type CharUnit = { code: number; mark?: DiacriticMark };

const SUPPORTED_MARKS = new Set<number>([
  0x0300, // grave `
  0x0301, // acute ´
  0x0302, // circumflex ^
  0x0303, // tilde ~
  0x0308, // diaeresis ¨
  0x0327, // cedilla ¸
]);

/**
 * Parses Portuguese text into ASCII base codes paired with optional combining diacritics,
 * normalizing typographic quotes, dashes and ellipsis while preserving PT-BR accents.
 */
function parseTextUnits(s: string): CharUnit[] {
  const normalized = s
    .replace(/[‘’‚]/g, "'")
    .replace(/[“”„]/g, '"')
    .replace(/[‒–—―]/g, "-")
    .replace(/…/g, "...")
    .replace(/\r/g, "")
    .normalize("NFD");

  const units: CharUnit[] = [];
  for (let i = 0; i < normalized.length; i++) {
    const cp = normalized.charCodeAt(i);
    if (cp >= 0x0300 && cp <= 0x036f) {
      if (SUPPORTED_MARKS.has(cp) && units.length > 0 && !units[units.length - 1].mark) {
        units[units.length - 1].mark = cp as DiacriticMark;
      }
      continue;
    }
    if ((cp >= 0x20 && cp <= 0x7e) || cp === 0x0a) {
      units.push({ code: cp });
    }
  }
  return units;
}

/**
 * Generates lightweight single-stroke diacritic paths in font coordinates (y up)
 * positioned relative to the base glyph's actual stroke bounding box.
 */
function diacriticStrokes(
  baseGlyph: RawGlyph,
  code: number,
  mark: DiacriticMark,
): { strokes: number[][]; skipDot: boolean } {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  // For lowercase 'i' with an accent (í), ignore its dot stroke when computing stem top
  const isLowerI = code === 105;
  const skipDot = isLowerI && mark !== 0x0327;
  const stemStrokes =
    skipDot && baseGlyph.strokes.length > 1
      ? baseGlyph.strokes.slice(0, 1)
      : baseGlyph.strokes;

  for (const st of stemStrokes) {
    for (let k = 0; k < st.length; k += 2) {
      const px = st[k];
      const py = st[k + 1];
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
  }

  if (!Number.isFinite(minX)) {
    minX = 0;
    maxX = baseGlyph.adv || 320;
    minY = 0;
    maxY = 520;
  }

  const cx = (minX + maxX) * 0.5;
  const w = Math.max(180, Math.min(340, maxX - minX));
  const gap = 94;
  const topY = maxY + gap;

  if (mark === 0x0301) {
    // Acute ´
    return {
      skipDot,
      strokes: [[cx - w * 0.12, topY, cx + w * 0.24, topY + 130]],
    };
  }
  if (mark === 0x0300) {
    // Grave `
    return {
      skipDot,
      strokes: [[cx - w * 0.22, topY + 130, cx + w * 0.14, topY]],
    };
  }
  if (mark === 0x0302) {
    // Circumflex ^
    return {
      skipDot,
      strokes: [
        [
          cx - w * 0.3,
          topY,
          cx,
          topY + 130,
          cx + w * 0.3,
          topY,
        ],
      ],
    };
  }
  if (mark === 0x0303) {
    // Tilde ~
    const half = w * 0.36;
    const base = topY + 46;
    return {
      skipDot,
      strokes: [
        [
          cx - half,
          base - 18,
          cx - half * 0.4,
          base + 48,
          cx + half * 0.4,
          base - 36,
          cx + half,
          base + 24,
        ],
      ],
    };
  }
  if (mark === 0x0308) {
    // Diaeresis ¨
    const dx = Math.max(68, w * 0.22);
    return {
      skipDot,
      strokes: [
        [cx - dx, topY + 40],
        [cx + dx, topY + 40],
      ],
    };
  }
  // Cedilla ¸ (ç, Ç)
  const botY = Math.min(minY, 0);
  return {
    skipDot: false,
    strokes: [
      [
        cx + 12,
        botY - 12,
        cx + 42,
        botY - 68,
        cx + 16,
        botY - 134,
        cx - 56,
        botY - 138,
      ],
    ],
  };
}

export function rand(i: number, c: number, k: number): number {
  const s = Math.sin(i * 127.1 + c * 311.7 + k * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

export function makeStroke(pts: number[], ci: number): RawStroke {
  const cum = [0];
  let len = 0;

  if (pts.length === 2) {
    const d = `M${pts[0].toFixed(1)} ${pts[1].toFixed(1)}l0.01 0`;
    return {
      d,
      pts: [pts[0], pts[1], pts[0] + 0.01, pts[1]],
      cum: [0, 0.01],
      len: 0.01,
      ci,
    };
  }

  for (let k = 2; k < pts.length; k += 2) {
    len += Math.hypot(pts[k] - pts[k - 2], pts[k + 1] - pts[k - 1]);
    cum.push(len);
  }

  const n = pts.length / 2;
  let d = `M${pts[0].toFixed(1)} ${pts[1].toFixed(1)}`;

  if (n === 2) {
    d += `L${pts[2].toFixed(1)} ${pts[3].toFixed(1)}`;
    return { d, pts, cum, len, ci };
  }

  // Compute corner-preserving Catmull-Rom tangents so flowing curves are
  // silky-smooth while genuine cusps and acute corners (^, V, Z, m/n) stay crisp.
  const tx = new Array<number>(n).fill(0);
  const ty = new Array<number>(n).fill(0);
  const tension = 1 / 6;

  tx[0] = (pts[2] - pts[0]) * 0.14;
  ty[0] = (pts[3] - pts[1]) * 0.14;
  tx[n - 1] = (pts[2 * n - 2] - pts[2 * n - 4]) * 0.14;
  ty[n - 1] = (pts[2 * n - 1] - pts[2 * n - 3]) * 0.14;

  for (let i = 1; i < n - 1; i++) {
    const px = pts[2 * i - 2];
    const py = pts[2 * i - 1];
    const cx = pts[2 * i];
    const cy = pts[2 * i + 1];
    const nx = pts[2 * i + 2];
    const ny = pts[2 * i + 3];

    const v1x = cx - px;
    const v1y = cy - py;
    const v2x = nx - cx;
    const v2y = ny - cy;
    const d1 = Math.hypot(v1x, v1y);
    const d2 = Math.hypot(v2x, v2y);

    if (d1 > 1e-4 && d2 > 1e-4) {
      const cosAngle = (v1x * v2x + v1y * v2y) / (d1 * d2);
      if (cosAngle >= 0.25) {
        tx[i] = (nx - px) * tension;
        ty[i] = (ny - py) * tension;
      }
    }
  }

  for (let i = 0; i < n - 1; i++) {
    const x0 = pts[2 * i];
    const y0 = pts[2 * i + 1];
    const x1 = pts[2 * i + 2];
    const y1 = pts[2 * i + 3];
    const segLen = Math.hypot(x1 - x0, y1 - y0);
    if (segLen < 1e-4) continue;

    const maxHandle = segLen * 0.35;
    let h1x = tx[i];
    let h1y = ty[i];
    const h1Len = Math.hypot(h1x, h1y);
    if (h1Len > maxHandle) {
      const scale = maxHandle / h1Len;
      h1x *= scale;
      h1y *= scale;
    }

    let h2x = tx[i + 1];
    let h2y = ty[i + 1];
    const h2Len = Math.hypot(h2x, h2y);
    if (h2Len > maxHandle) {
      const scale = maxHandle / h2Len;
      h2x *= scale;
      h2y *= scale;
    }

    const c1x = x0 + h1x;
    const c1y = y0 + h1y;
    const c2x = x1 - h2x;
    const c2y = y1 - h2y;

    d += `C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }

  return { d, pts, cum, len, ci };
}

/**
 * Sets paragraphs in a hand: word wrap to `width`, per-paragraph alignment, and
 * subtle calligraphic variations seeded by character index and code so an
 * unchanged prefix always lays out identically while you type after it.
 */
export function layoutText(
  paras: RawPara[],
  hand: RawHandName,
  size: number,
  width: number,
  lead = 1.46,
): RawLayout {
  const sc = size / 1000;
  const track = (hand === "script" ? 0.028 : 0.045) * size;
  const paraGap = size * 0.24;
  const strokes: RawStroke[] = [];
  const lh = size * lead;
  let y = size * 0.86;
  let ci = 0;
  let maxW = 0;
  let lines = 0;

  for (let p = 0; p < paras.length; p++) {
    if (p > 0 && lines > 0) {
      y += paraGap;
    }
    const units = parseTextUnits(paras[p].text);
    const align = paras[p].align || "left";

    // Split into words on space (32) and explicit newlines (10)
    const paragraphsOfWords: CharUnit[][][] = [[]];
    let currentWord: CharUnit[] = [];
    for (const u of units) {
      if (u.code === 10) {
        if (currentWord.length) {
          paragraphsOfWords[paragraphsOfWords.length - 1].push(currentWord);
          currentWord = [];
        }
        paragraphsOfWords.push([]);
      } else if (u.code === 32) {
        if (currentWord.length) {
          paragraphsOfWords[paragraphsOfWords.length - 1].push(currentWord);
          currentWord = [];
        } else {
          paragraphsOfWords[paragraphsOfWords.length - 1].push([]);
        }
      } else {
        currentWord.push(u);
      }
    }
    if (currentWord.length) {
      paragraphsOfWords[paragraphsOfWords.length - 1].push(currentWord);
    }

    type Item = { code: number; mark?: DiacriticMark; adv: number; ci: number };

    for (const words of paragraphsOfWords) {
      let line: Item[] = [];
      let lineW = 0;

      const flush = () => {
        while (line.length && line[line.length - 1].code === 32) {
          lineW -= line[line.length - 1].adv;
          line.pop();
        }
        let x =
          align === "right"
            ? width - lineW
            : align === "center"
              ? (width - lineW) / 2
              : 0;

        for (const it of line) {
          if (it.code !== 32) {
            const g = glyph(hand, it.code);
            const s = sc * (1 + (rand(it.ci, it.code, 1) - 0.5) * 0.014);
            const dy = (rand(it.ci, it.code, 2) - 0.5) * size * 0.01;

            const extra = it.mark
              ? diacriticStrokes(g, it.code, it.mark)
              : null;
            const baseStrokes =
              extra?.skipDot && g.strokes.length > 1
                ? g.strokes.slice(0, 1)
                : g.strokes;

            for (const st of baseStrokes) {
              if (st.length < 2) continue;
              const pts: number[] = [];
              for (let k = 0; k < st.length; k += 2) {
                pts.push(x + st[k] * s, y + dy - st[k + 1] * s);
              }
              strokes.push(makeStroke(pts, it.ci));
            }

            if (extra) {
              for (const st of extra.strokes) {
                if (st.length < 2) continue;
                const pts: number[] = [];
                for (let k = 0; k < st.length; k += 2) {
                  pts.push(x + st[k] * s, y + dy - st[k + 1] * s);
                }
                strokes.push(makeStroke(pts, it.ci));
              }
            }
          }
          x += it.adv;
        }
        maxW = Math.max(maxW, lineW);
        lines++;
        y += lh;
        line = [];
        lineW = 0;
      };

      for (let w = 0; w < words.length; w++) {
        const word = words[w];
        const items: Item[] = [];
        let ww = 0;
        for (let k = 0; k < word.length; k++) {
          const u = word[k];
          const adv = glyph(hand, u.code).adv * sc + track;
          items.push({ code: u.code, mark: u.mark, adv, ci: ci + k });
          ww += adv;
        }
        ci += word.length;
        if (line.length && lineW + ww > width) flush();
        if (ww > width) {
          for (const it of items) {
            if (line.length && lineW + it.adv > width) flush();
            line.push(it);
            lineW += it.adv;
          }
        } else {
          for (const it of items) line.push(it);
          lineW += ww;
        }
        if (w < words.length - 1) {
          const adv = glyph(hand, 32).adv * sc * 1.08;
          line.push({ code: 32, adv, ci });
          lineW += adv;
        }
        ci++;
      }
      flush();
    }
  }

  return {
    strokes,
    width: maxW,
    height: lines ? y - lh + size * 0.34 : 0,
    size,
    chars: ci,
  };
}

export function fitLayout(
  paras: RawPara[],
  hand: RawHandName,
  w: number,
  h: number,
  sizes: number[],
  lead?: number,
): RawLayout {
  let out = layoutText(paras, hand, sizes[0], w, lead);
  for (let i = 1; i < sizes.length && out.height > h; i++) {
    out = layoutText(paras, hand, sizes[i], w, lead);
  }
  return out;
}

export function joinStrokes(strokes: RawStroke[], from = 0, to = Infinity): string {
  let d = "";
  for (const s of strokes) if (s.ci >= from && s.ci < to) d += s.d;
  return d;
}

export function pointAt(s: RawStroke, along: number, out: number[]): number[] {
  const n = s.cum.length;
  if (along <= 0) {
    out[0] = s.pts[0];
    out[1] = s.pts[1];
    return out;
  }
  if (along >= s.len) {
    out[0] = s.pts[2 * n - 2];
    out[1] = s.pts[2 * n - 1];
    return out;
  }
  let k = 1;
  while (k < n - 1 && s.cum[k] < along) k++;
  const a = s.cum[k - 1];
  const t = (along - a) / Math.max(1e-6, s.cum[k] - a);
  out[0] = s.pts[2 * k - 2] + (s.pts[2 * k] - s.pts[2 * k - 2]) * t;
  out[1] = s.pts[2 * k - 1] + (s.pts[2 * k + 1] - s.pts[2 * k - 1]) * t;
  return out;
}

export function sharedPrefix(a: RawStroke[], b: RawStroke[]): number {
  let i = 0;
  while (i < a.length && i < b.length && a[i].d === b[i].d) i++;
  return i;
}

/**
 * Two-link inverse kinematics. Returns the shoulder angle, the elbow and the forearm
 * angle (radians). `bend` picks which side the elbow folds to.
 */
export function solveArm(
  bx: number,
  by: number,
  l1: number,
  l2: number,
  tx: number,
  ty: number,
  bend: number,
) {
  const dx = tx - bx;
  const dy = ty - by;
  const raw = Math.hypot(dx, dy);
  const d = Math.min(Math.max(raw, Math.abs(l1 - l2) + 0.001), l1 + l2 - 0.001);
  const th = Math.atan2(dy, dx);
  const c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const A = Math.acos(Math.min(1, Math.max(-1, c)));
  const a1 = th + (bend < 0 ? -A : A);
  const ex = bx + l1 * Math.cos(a1);
  const ey = by + l1 * Math.sin(a1);
  const a2 = Math.atan2(ty - ey, tx - ex);
  return { a1, a2, ex, ey, reach: raw <= l1 + l2 };
}

export function apply(m: number[], x: number, y: number, out: number[]): number[] {
  out[0] = m[0] * x + m[2] * y + m[4];
  out[1] = m[1] * x + m[3] * y + m[5];
  return out;
}

export function placeMatrix(tx: number, ty: number, deg: number): number[] {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [c, s, -s, c, tx, ty];
}

export function shift(m: number[], x: number, y: number): number[] {
  return [
    m[0],
    m[1],
    m[2],
    m[3],
    m[0] * x + m[2] * y + m[4],
    m[1] * x + m[3] * y + m[5],
  ];
}

export function swash(x0: number, x1: number, y: number): RawStroke {
  const pts: number[] = [];
  for (let x = x0; x <= x1; x += 6) {
    const t = (x - x0) / (x1 - x0);
    pts.push(x, y + Math.sin(t * Math.PI * 1.6 + 0.4) * 5 - t * 6);
  }
  return makeStroke(pts, 9999);
}

/** Pen pace in em per second: Lento, Ritmo, Rápido. */
export const PACES = {
  lento: 7,
  ritmo: 16,
  rapido: 40,
} as const;

export type RawPaceName = keyof typeof PACES;

export function writeSeconds(strokes: RawStroke[], size: number, pace: number): number {
  let len = 0;
  for (const s of strokes) len += s.len;
  return len / (size * pace);
}

const inkCache: Record<string, RawLayout> = {};
export function cachedLayout(key: string, make: () => RawLayout): RawLayout {
  return inkCache[key] || (inkCache[key] = make());
}

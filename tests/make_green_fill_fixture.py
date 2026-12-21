#!/usr/bin/env python3
"""Build a synthetic S27-like workbook whose blank BC cell has a static green fill."""
import sys
from openpyxl import Workbook
from openpyxl.styles import PatternFill

path = sys.argv[1]
wb = Workbook()
master = wb.active
master.title = "Master Sheet"

master["A8"] = "Flight"
master["B8"] = "Cadet Name"
master["C8"] = "AS Level"
master["D8"] = "Class"
master["E8"] = "Obj Req'd"
master["F8"] = "Obj Met"
master["G8"] = "% Met"
master["H1"] = "PLO 1 · LEADER OF CHARACTER (LOC)"
master["H2"] = "Objective"
master["H3"] = "Ka"
master["H4"] = "Ka"
master["H5"] = "Kb"
master["H6"] = "Kb"
master["D3"] = "BC"
master["D4"] = "BCL"
master["D5"] = "ICL"
master["D6"] = "SCL"
master["H7"] = "Honor Code"
master["H8"] = "1.1"
master["A9"] = "Alpha"
master["B9"] = "Cadet, Alpha A."
master["C9"] = "AS100"
master["D9"] = "BC"
master["H9"] = None
master["H9"].fill = PatternFill(start_color="C6EFCE", end_color="C6EFCE", fill_type="solid")

notes = wb.create_sheet("Instructions")
notes["A1"] = "Synthetic fixture only"

prof = wb.create_sheet("Objective Proficiencies")
prof["A1"] = "Objective Number"
prof["B1"] = "Objective Description"
prof["C1"] = "Ka"
prof["D1"] = "Kb"
prof["E1"] = "P1"
prof["F1"] = "P2"
prof["G1"] = "P3"
prof["H1"] = "Required Level"
prof["I1"] = "Achievement"
prof["A2"] = "1.1"
prof["B2"] = "Recall the Cadet Honor Code."
prof["C2"] = "State the Honor Code from memory."

wb.save(path)

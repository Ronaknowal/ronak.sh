"""The three small calculations of the lesson, with made-up numbers small enough to follow by hand.
Run: python by_hand.py"""
import sys
sys.stdout.reconfigure(encoding="utf-8")
import numpy as np

print("1. One word, two house styles that swap two destinations")
style_1 = np.array([.8, .2])          # chance of the word on a bag for destination a, b under style 1
style_2 = np.array([.2, .8])
pooled = (style_1 + style_2) / 2
print(f"   style 1: {style_1[0]:.1f} for a, {style_1[1]:.1f} for b   style 2: {style_2[0]:.1f} for a, {style_2[1]:.1f} for b")
print(f"   one table for both styles: {pooled[0]:.1f} for a, {pooled[1]:.1f} for b: the word says nothing")

print("\n2. A counted table started from the past: the word 'mend'")
q_repair, q_floor = .06, .01          # share of 'mend' among words on bags for each destination, past books
words_repair, mend_repair = 20, 0     # the new shop's sorted bags: words on repair-bench bags, of them 'mend'
words_floor, mend_floor = 30, 6
print(f"   past books: {q_repair:.2f} of the words on repair-bench bags are 'mend', {q_floor:.2f} on shop-floor bags")
print(f"   new shop:   {mend_repair} of {words_repair} words on repair-bench bags, {mend_floor} of {words_floor} on shop-floor bags")
for n0 in (10, 100, 1000):
    repair = (n0 * q_repair + mend_repair) / (n0 + words_repair)
    floor = (n0 * q_floor + mend_floor) / (n0 + words_floor)
    says = "shop floor" if floor > repair else "repair bench"
    print(f"   past worth {n0:4d} words: repair bench {repair:.4f}, shop floor {floor:.4f}   'mend' now points to the {says}")

print("\n3. Fitting a code of two numbers on three sorted bags")
Phi = np.array([[1., 0.], [1., 1.], [0., 1.]])    # what one unit of each code number adds to a bag's score
r = np.array([.4, .7, .2])                         # what the common way of reading leaves unexplained
pull = .1
A = Phi.T @ Phi + pull * np.eye(2)
b = Phi.T @ r
z = np.linalg.solve(A, b)
print(f"   A = Phi'Phi + pull I = {A.tolist()},  b = Phi'r = {b.round(4).tolist()}")
print(f"   determinant {np.linalg.det(A):.2f}")
print(f"   code z = ({z[0]:.4f}, {z[1]:.4f});  left unexplained after the fit: {np.round(r - Phi @ z, 4).tolist()}")

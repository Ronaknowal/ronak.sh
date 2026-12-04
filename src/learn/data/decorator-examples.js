import { decoratorCoreExamples } from "./decorator-core-examples.js";

export const decoratorExamples = {...decoratorCoreExamples};

decoratorExamples.order = {
  code:`from functools import wraps

def double(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        return function(*args, **kwargs) * 2
    return wrapper

def cap(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        return min(function(*args, **kwargs), 10)
    return wrapper

def reading(value):
    return value

cap_outside = cap(double(reading))
double_outside = double(cap(reading))
for value in [3, 8, 12]:
    print(value, cap_outside(value), double_outside(value))`,
  output:`3 6 6
8 10 16
12 10 20`,
};

decoratorExamples.registry = {
  code:`handlers = {}

def register(name):
    def decorate(function):
        if name in handlers:
            raise ValueError("duplicate handler: " + name)
        handlers[name] = function
        return function  # Registration needs no per-call wrapper.
    return decorate

@register("celsius")
def convert_celsius(value):
    return value * 9 / 5 + 32

print(sorted(handlers))
print(handlers["celsius"] is convert_celsius)
print(handlers["celsius"](20))`,
  output:`['celsius']
True
68.0`,
};

decoratorExamples.restore = {
  code:`from contextlib import contextmanager

@contextmanager
def temporary_value(settings, key, value):
    """Temporarily replace one mapping entry, restoring its previous presence.

    Single-threaded use only. This is a shallow binding change, not a copy
    of mutable values or a transaction over every entry in settings.
    """
    missing = object()
    original = settings.get(key, missing)
    settings[key] = value
    try:
        yield settings
    finally:
        if original is missing:
            settings.pop(key, None)
        else:
            settings[key] = original

settings = {"units": "C", "limit": None}
try:
    with temporary_value(settings, "units", "F"):
        print("outer", settings["units"])
        with temporary_value(settings, "units", "K"):
            print("inner", settings["units"])
        print("restored outer", settings["units"])
        raise ValueError("stop experiment")
except ValueError as error:
    print("caught", error)
print("final", settings)
with temporary_value(settings, "debug", True):
    print("debug", settings["debug"])
print("debug present:", "debug" in settings)`,
  output:`outer F
inner K
restored outer F
caught stop experiment
final {'units': 'C', 'limit': None}
debug True
debug present: False`,
};

decoratorExamples.restoreShallow = {
  code:`from contextlib import contextmanager

@contextmanager
def temporary_value(settings, key, value):
    missing = object()
    original = settings.get(key, missing)
    settings[key] = value
    try:
        yield settings
    finally:
        if original is missing:
            settings.pop(key, None)
        else:
            settings[key] = original

settings = {"units": "C", "skip": ["header"]}
with temporary_value(settings, "units", "F"):
    settings["skip"].append("footer")
print("after units block:", settings["skip"])

with temporary_value(settings, "skip", ["blank"]):
    settings["skip"].append("total")
    print("inside skip block:", settings["skip"])
print("after skip block:", settings["skip"])`,
  output:`after units block: ['header', 'footer']
inside skip block: ['blank', 'total']
after skip block: ['header', 'footer']`,
};

decoratorExamples.selectiveExit = {
  code:`class ConfigSection:
    def __init__(self, name):
        self.name = name

    def __enter__(self):
        print("begin", self.name)
        return self

    def __exit__(self, error_type, error, traceback):
        print("end", self.name)
        return error_type is KeyError

config = {"units": "C"}
try:
    with ConfigSection("port"):
        port = config["port"]
        print("port", port)
    print("after port section")
except ValueError as error:
    print("caught:", error)

try:
    with ConfigSection("rate"):
        rate = int("fast")
        print("rate", rate)
    print("after rate section")
except ValueError as error:
    print("caught:", error)`,
  output:`begin port
end port
after port section
begin rate
end rate
caught: invalid literal for int() with base 10: 'fast'`,
};

decoratorExamples.pairSources = {
  code:`from contextlib import ExitStack, contextmanager
from io import StringIO

made = []

def open_source(text):
    if text is None:
        raise ValueError("no second source")
    source = StringIO(text)
    made.append(source)
    return source

@contextmanager
def pair_unsafe(first_text, second_text):
    first = open_source(first_text)
    second = open_source(second_text)
    try:
        yield first, second
    finally:
        second.close()
        first.close()

@contextmanager
def pair_safe(first_text, second_text):
    with ExitStack() as stack:
        first = open_source(first_text)
        stack.callback(first.close)
        second = open_source(second_text)
        stack.callback(second.close)
        yield first, second

for manager in (pair_unsafe, pair_safe):
    made.clear()
    try:
        with manager("18\\n", None) as (first, second):
            print("body runs")
    except ValueError as error:
        print(manager.__name__, "caught:", error)
    print("first closed:", made[0].closed)`,
  output:`pair_unsafe caught: no second source
first closed: False
pair_safe caught: no second source
first closed: True`,
};

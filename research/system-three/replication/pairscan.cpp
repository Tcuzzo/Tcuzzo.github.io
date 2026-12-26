// Public synthetic count checker. Copyright 2026 Truitt Jermaine Cousin.
// System Three research release terms. Run with a C++17 compiler.
#include <cstdint>
#include <iostream>
#include <cstdlib>
int main() {
    using count=std::uint64_t;
    const int n=100000;
    count all=0, distinct=0, unordered=0, neighbor=0, bad=0;
    for (int first=0;first<n;++first) {
        for (int second=0;second<n;++second) {
            const count key=count(first)*n+second;
            bad+=key/n!=count(first) || key%n!=count(second);
            ++all;
            distinct+=first!=second;
            unordered+=first<second;
            const int d=std::abs(first-second);
            neighbor+=(d>0 && (d<=8 || d>=n-8));
        }
    }
    std::cout << "{\"pairs\":"<<all<<",\"distinct\":"<<distinct
        <<",\"unordered\":"<<unordered<<",\"ring_edges\":"<<neighbor
        <<",\"inverse_errors\":"<<bad<<"}\n";
    return !(all==10000000000ULL && distinct==9999900000ULL &&
        unordered==4999950000ULL && neighbor==1600000 && bad==0);
}
